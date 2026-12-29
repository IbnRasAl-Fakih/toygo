#!/bin/sh
# Publish only the browser assets, never SQL, logs, patches or repository metadata.
set -eu
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
cp index.html dist/
cp TOYGO_Interactive_Design_v2.0.html dist/
cp styles.css dist/
cp review.css dist/
cp constants.js dist/
cp demo-data.js routes.js quiet.js i18n.js i18n-cabinet.js dist/
cp components.js dist/
cp help-page.js dist/
cp mytoy-page.js dist/
cp partner-page.js dist/
cp app.js dist/
cp supabase-config.js dist/
cp partner-applications.js dist/
cp review.js dist/
cp help-hero.png dist/
cp home-steps.png dist/
cp mytoy-banner.png dist/
cp mytoy-hero.png dist/
cp partner-cta-calendar.png dist/
cp partner-dashboard-illustration.svg dist/
cp partner-dashboard-ru.png dist/
cp partner-dashboard-white-pro.png dist/
cp partner-dashboard-white-pro-kk.png dist/
cp partner-features-art.png dist/
cp partner-hero.png dist/
cp planner-gift.svg dist/
cp planner-mountains-cartoon.png dist/
cp planner-mountains-grounded.png dist/
cp planner-mountains-illustrated.png dist/
cp planner-mountains-photo.png dist/
cp planner-mountains.svg dist/
cp toygo-logo.svg dist/
cp -r img dist/
node build-seo.js
