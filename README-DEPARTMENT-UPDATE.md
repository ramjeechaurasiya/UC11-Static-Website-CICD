# CRAVE — Department Website Content Update

This package replaces the original food-ordering website content with a **Department of Information Technology** static website while preserving the CRAVE name, original colors and font system, major layout patterns, animated hero, and Vite deployment conventions.

## Updated content
- Department hero and rotating highlights
- About, vision, mission
- Academics/topics with clickable quick-search
- Department opportunity cards with live search, category filters and sorting
- Faculty expertise (without invented names)
- Labs and facilities
- Department update noticeboard
- Contact section and mobile navigation
- Environment, version and commit metadata preserved for CI/CD demos

## Replace in your repository
1. Take a backup of your existing `frontend/` directory.
2. Copy the `frontend/` folder from this ZIP to the repository root, replacing matching files. No Terraform, buildspec, Jenkinsfile, or CodePipeline configuration needs to be changed.
3. In Windows PowerShell run:
   ```powershell
   cd D:\UC11-Static-Website-CICD\frontend
   npm ci
   npm run build
   npm run dev
   ```
4. Confirm local website content and navigation, then stage only the actual frontend source changes:
   ```powershell
   cd D:\UC11-Static-Website-CICD
   git add frontend/index.html frontend/script.js frontend/style.css
   git commit -m "Update CRAVE website for the Information Technology department"
   git push origin main
   ```
5. GitHub push triggers AWS CodePipeline; test Staging, then manually approve Production after review.

## Notes
- No real faculty names, department phone numbers, official events or placement statistics were invented. Replace illustrative material with verified department information before presenting the site as official.
- The original app's `deployment-info.js` is unchanged. Vite build inputs and environment variables remain compatible.
- This environment could validate JavaScript syntax and ESLint but not run a full Linux Vite build with the uploaded Windows node_modules (missing Linux-native Rolldown binding). Run `npm ci && npm run build` on Windows/CodeBuild to confirm.
