const { execSync } = require('child_process');

try {

  const branchesRaw = execSync('git branch', { encoding: 'utf-8' });
  const branches = branchesRaw
    .split('\n')
    .map(b => b.replace('*', '').trim())
    .filter(Boolean);

  console.log('Branches locales trouvées :', branches);

  branches.forEach(branch => {
    console.log(`\n📤 Pushing branch: ${branch}`);
    try {
      execSync(`git push origin ${branch}`, { stdio: 'inherit' });
      console.log(`✅ Branch ${branch} pushée avec succès !`);
    } catch (err) {
      console.error(`❌ Erreur en pushant la branche ${branch}:`, err.message);
    }
  });

  console.log('\n🎉 Toutes les branches ont été traitées !');
} catch (err) {
  console.error('Erreur lors de la récupération des branches :', err.message);
}