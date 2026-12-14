// Regressão visual, lado Node: compara o print atual com a referência aprovada (pixelmatch).
// IO: lê/grava cypress/visual/referencia/<nome>.png (versionado no git) e grava a imagem de diferença na pasta da execução.
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const PASTA_REFERENCIA = path.join(__dirname, "..", "visual", "referencia");

async function compararVisual({ nome, atual, atualizar }, pastaExecucao) {
  const referencia = path.join(PASTA_REFERENCIA, `${nome}.png`);

  // Sem referência (1ª vez) ou atualização pedida: o print atual vira a referência, para revisar e commitar.
  if (atualizar || !fs.existsSync(referencia)) {
    fs.mkdirSync(PASTA_REFERENCIA, { recursive: true });
    fs.copyFileSync(atual, referencia);
    return { novaReferencia: true, referencia };
  }

  const ref = PNG.sync.read(fs.readFileSync(referencia));
  const img = PNG.sync.read(fs.readFileSync(atual));
  if (ref.width !== img.width || ref.height !== img.height) {
    return { percentual: 100, motivo: `tamanho mudou de ${ref.width}x${ref.height} para ${img.width}x${img.height}` };
  }

  // pixelmatch é só ESM: import dinâmico dentro do config (CommonJS).
  const { default: pixelmatch } = await import("pixelmatch");
  const diff = new PNG({ width: ref.width, height: ref.height });
  const pixels = pixelmatch(ref.data, img.data, diff.data, ref.width, ref.height, { threshold: 0.1 });
  const percentual = Number(((pixels / (ref.width * ref.height)) * 100).toFixed(3));

  if (!pixels) return { percentual };
  const pastaDiff = path.join(pastaExecucao, "visual");
  fs.mkdirSync(pastaDiff, { recursive: true });
  const diferenca = path.join(pastaDiff, `${nome}-diferenca.png`);
  fs.writeFileSync(diferenca, PNG.sync.write(diff));
  return { percentual, diferenca };
}

module.exports = { compararVisual };
