import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outputDir = new URL('../public/gallery/', import.meta.url);

const designs = [
  { bg: '#17324D', fg: '#F4D58D', shape: '<circle cx="400" cy="280" r="150" fill="#F4D58D"/><path d="M0 470 L250 240 L450 450 L620 260 L800 480 V600 H0Z" fill="#4F8065"/>' },
  { bg: '#DCEAF2', fg: '#17324D', shape: '<circle cx="580" cy="170" r="75" fill="#E8A44A"/><path d="M0 430 L220 170 L430 430 L600 250 L800 450 V600 H0Z" fill="#668B72"/>' },
  { bg: '#263B35', fg: '#F5E9C9', shape: '<path d="M0 390 Q200 220 400 390 T800 390 V600 H0Z" fill="#789B78"/><path d="M0 480 Q200 310 400 480 T800 480 V600 H0Z" fill="#D4A373"/>' },
  { bg: '#E8DCC8', fg: '#273B4A', shape: '<circle cx="400" cy="260" r="110" fill="#D98C59"/><path d="M0 470 L200 300 L390 470 L600 280 L800 470 V600 H0Z" fill="#557B69"/>' },

  { bg: '#203B56', fg: '#FFFFFF', shape: '<rect x="100" y="160" width="150" height="330" fill="#D88C58"/><rect x="280" y="90" width="180" height="400" fill="#83A6A0"/><rect x="490" y="200" width="210" height="290" fill="#D8B56D"/>' },
  { bg: '#E7E3D8', fg: '#263B4A', shape: '<path d="M0 600 V300 L120 200 V600Z M150 600 V120 L300 40 V600Z M340 600 V240 L510 130 V600Z M550 600 V170 L800 280 V600Z" fill="#597A87"/><rect x="0" y="510" width="800" height="90" fill="#D5A46C"/>' },
  { bg: '#3D4B50', fg: '#FFFFFF', shape: '<rect x="70" y="250" width="180" height="280" fill="#D98B5F"/><rect x="270" y="120" width="190" height="410" fill="#9AB4A0"/><rect x="480" y="200" width="240" height="330" fill="#E3C47A"/>' },
  { bg: '#D7E4E8', fg: '#263B4A', shape: '<path d="M0 500 L120 350 L240 500 L360 230 L490 500 L620 300 L800 500 V600 H0Z" fill="#557B87"/><rect x="0" y="500" width="800" height="100" fill="#D7AD7C"/>' },

  { bg: '#E9D8C8', fg: '#263B4A', shape: '<circle cx="400" cy="230" r="105" fill="#B87556"/><path d="M210 570 Q220 350 400 350 Q580 350 590 570Z" fill="#456C72"/><path d="M300 230 Q300 90 430 130 Q510 150 500 260 Q460 180 380 190Z" fill="#35433D"/>' },
  { bg: '#D5E3DA', fg: '#263B4A', shape: '<circle cx="400" cy="220" r="100" fill="#D69A75"/><path d="M180 570 Q200 340 400 350 Q600 340 620 570Z" fill="#9A6D57"/><path d="M300 170 Q350 70 470 130 L510 240 Q450 170 310 220Z" fill="#3D3938"/>' },
  { bg: '#E5D6C5', fg: '#273B4A', shape: '<circle cx="400" cy="220" r="100" fill="#A96F54"/><path d="M170 570 Q190 350 400 350 Q610 350 630 570Z" fill="#536D57"/><path d="M290 180 Q300 70 430 110 Q510 140 510 240 Q440 160 290 220Z" fill="#272E32"/>' },
  { bg: '#344B54', fg: '#FFFFFF', shape: '<circle cx="400" cy="220" r="105" fill="#D8A17C"/><path d="M180 570 Q190 350 400 350 Q610 350 620 570Z" fill="#D6B47C"/><path d="M290 170 Q320 70 450 120 Q520 160 500 250 Q430 150 300 230Z" fill="#292D32"/>' }
];

await mkdir(outputDir, { recursive: true });

for (let i = 0; i < designs.length; i++) {
  const id = `ph-${String(i + 1).padStart(2, '0')}`;
  const { bg, fg, shape } = designs[i];

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="800" height="600" viewBox="0 0 800 600"
     role="img" aria-labelledby="title description">
  <title id="title">${id} - Hình minh họa hư cấu</title>
  <desc id="description">Ảnh minh họa hư cấu được tạo từ các hình học đơn giản.</desc>
  <rect width="800" height="600" fill="${bg}"/>
  ${shape}
  <rect x="20" y="550" width="100" height="30" rx="5" fill="${bg}" opacity="0.9"/>
  <text x="32" y="571" font-family="Arial, sans-serif"
        font-size="16" font-weight="bold" fill="${fg}">${id}</text>
  <text x="780" y="580" text-anchor="end"
        font-family="Arial, sans-serif" font-size="12"
        fill="${fg}" opacity="0.9">HÌNH MINH HỌA HƯ CẤU</text>
</svg>`;

  await writeFile(join(outputDir.pathname, `${id}.svg`), svg, 'utf8');
}

console.log('Generated 12 fictional gallery SVG illustrations.');
