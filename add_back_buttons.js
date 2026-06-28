const fs = require('fs');
const path = require('path');

const files = [
  "src/app/dashboard/academy/profile/page.tsx",
  "src/app/dashboard/academy/roster/page.tsx",
  "src/app/dashboard/academy/trials/page.tsx",
  "src/app/dashboard/parent/ai-report/page.tsx",
  "src/app/dashboard/parent/clips/page.tsx",
  "src/app/dashboard/parent/link/page.tsx",
  "src/app/dashboard/parent/stats/page.tsx",
  "src/app/dashboard/player/achievements/page.tsx",
  "src/app/dashboard/player/clips/page.tsx",
  "src/app/dashboard/player/profile/page.tsx",
  "src/app/dashboard/player/reports/page.tsx",
  "src/app/dashboard/player/stats/page.tsx",
  "src/app/dashboard/scout/ai-assistant/page.tsx",
  "src/app/dashboard/scout/discover/page.tsx",
  "src/app/dashboard/scout/profile/page.tsx",
  "src/app/dashboard/scout/shortlist/page.tsx",
  "src/app/dashboard/scout/trials/page.tsx",
  "src/app/settings/page.tsx"
];

files.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Check if already imported
    if (!content.includes('BackButton')) {
      // Add import at the top (after other imports or "use client")
      const lines = content.split('\n');
      let importInserted = false;
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].trim().startsWith('import ') && !lines[i].includes('"use client"')) {
          lines.splice(i, 0, 'import BackButton from "@/components/ui/BackButton";');
          importInserted = true;
          break;
        }
      }
      
      content = lines.join('\n');
      
      // Add <BackButton /> right after the first `return (`
      content = content.replace(/return\s*\(\s*(<div[^>]*>|<main[^>]*>|<>)/i, (match) => {
        return `${match}\n      <BackButton />`;
      });
      
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`Updated ${file}`);
    }
  } else {
    console.log(`Skipped ${file} (does not exist)`);
  }
});
