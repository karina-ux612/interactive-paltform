import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const destination = process.argv[2];
if (!destination) {
  console.error('Укажите новую папку для сборки. node scripts/build-offline.mjs <папка>');
  process.exit(1);
}

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(destination);
const schoolFolder = 'Школа открытий 1-3 класс';
const school = join(output, schoolFolder);

await mkdir(output);
await cp(join(root, 'catalog'), join(output, 'catalog'), { recursive: true });
const catalog = await readFile(join(root, 'index.html'), 'utf8');
await writeFile(join(output, 'index.html'), catalog.replace('apps/school-discoveries/index.html', schoolFolder + '/index.html'));

const teacher = await readFile(join(root, 'teacher.html'), 'utf8');
await writeFile(join(output, 'teacher.html'), teacher.replace('apps/school-discoveries/index.html', schoolFolder + '/index.html'));

await cp(join(root, 'apps', 'computer-skills'), join(output, 'apps', 'computer-skills'), { recursive: true });
await cp(join(root, 'apps', 'oge-prep'), join(output, 'apps', 'oge-prep'), { recursive: true });
await cp(join(root, 'apps', 'med-trainer'), join(output, 'apps', 'med-trainer'), { recursive: true });
await cp(join(root, 'apps', 'primary-classes'), join(output, 'apps', 'primary-classes'), { recursive: true });
await cp(join(root, 'apps', 'school-discoveries'), school, { recursive: true });
await cp(join(root, 'packages', 'engine'), join(school, 'core'), { recursive: true });
const entry = join(school, 'index.html');
const course = await readFile(entry, 'utf8');
await writeFile(entry, course.replaceAll('../../packages/engine/', 'core/').replaceAll('../../catalog/accounts/', '../catalog/accounts/').replace('data-catalog="../../index.html"', 'data-catalog="../index.html"'));
