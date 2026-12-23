#!/usr/bin/env bash
# Publish generated deploy branches from monorepo main:
#   plesk-deploy -> apps/website contents at root (Plesk public site)
#   admin-deploy -> apps/admin build (dist) at root (Plesk admin subdomain)
# Run after every push to main that changes apps/website or apps/admin.
# (GitHub Actions would automate this, but pushing a workflow file needs
#  the `workflow` OAuth scope: gh auth refresh -h github.com -s workflow)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== website -> plesk-deploy =="
SHA=$(git subtree split --prefix=apps/website HEAD)
git push --force origin "$SHA:refs/heads/plesk-deploy"

echo "== admin build -> admin-deploy =="
(cd apps/admin && npm ci --no-audit --no-fund >/dev/null && npm run build)
cat > apps/admin/dist/web.config <<'XML'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <defaultDocument><files><clear /><add value="index.html" /></files></defaultDocument>
    <rewrite><rules>
      <rule name="SPA Fallback" stopProcessing="true">
        <match url=".*" />
        <conditions logicalGrouping="MatchAll">
          <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
          <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
        </conditions>
        <action type="Rewrite" url="/index.html" />
      </rule>
    </rules></rewrite>
  </system.webServer>
</configuration>
XML
cat > apps/admin/dist/.htaccess <<'HT'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
HT
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -a apps/admin/dist/. "$TMP/"
cd "$TMP"
git init -b admin-deploy -q
git config user.name "Akshay C K"
git config user.email "akshayck008@gmail.com"
git add -A
git commit -q -m "Admin build from monorepo main"
git push --force "$REMOTE" admin-deploy
rm -rf "$TMP"
echo "Done: plesk-deploy + admin-deploy published."
