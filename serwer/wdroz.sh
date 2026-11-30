# Wdrożenie profil.tostprox.xyz na kontenerze 102 (uruchamiane wewnątrz CT 102 przez `pct exec 102 -- sh -s`).
# Oczekuje w /tmp: profil.tgz (serwer/ i skrypty/ z repo github-profil), tostprox-profil.service, nginx-profil.conf.
set -e
TS=$(date +%Y%m%d-%H%M%S)
[ -d /opt/tostprox-profil ] && cp -a /opt/tostprox-profil /opt/tostprox-profil.bak-$TS
mkdir -p /opt/tostprox-profil
tar -xzf /tmp/profil.tgz -C /opt/tostprox-profil --no-same-owner
chown -R root:root /opt/tostprox-profil && chmod -R u=rwX,go=rX /opt/tostprox-profil
node --check /opt/tostprox-profil/serwer/serwer.mjs
install -m 644 /tmp/tostprox-profil.service /etc/systemd/system/tostprox-profil.service
systemctl daemon-reload
systemctl enable tostprox-profil >/dev/null 2>&1
systemctl restart tostprox-profil
install -m 644 /tmp/nginx-profil.conf /etc/nginx/sites-available/profil-tostprox
ln -sf /etc/nginx/sites-available/profil-tostprox /etc/nginx/sites-enabled/profil-tostprox
nginx -t 2>&1 | tail -1
systemctl reload nginx
rm -f /tmp/profil.tgz /tmp/tostprox-profil.service /tmp/nginx-profil.conf
sleep 2
systemctl is-active tostprox-profil
curl -s http://127.0.0.1:3009/api/stan | head -c 160; echo
curl -sk -o /dev/null -w 'https profil.tostprox.xyz/quiz -> %{http_code}\n' --resolve profil.tostprox.xyz:443:127.0.0.1 https://profil.tostprox.xyz/quiz
curl -sk -o /dev/null -w 'tostprox.xyz nadal -> %{http_code}\n' --resolve tostprox.xyz:443:127.0.0.1 https://tostprox.xyz/
echo "kopia (jeśli była): /opt/tostprox-profil.bak-$TS"
