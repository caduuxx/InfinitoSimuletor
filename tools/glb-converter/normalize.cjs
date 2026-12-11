const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { MathUtils, NodeIO } = require('@gltf-transform/core');
const { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
const { createDecoderModule } = require('draco3dgltf');
const { MeshoptDecoder } = require('meshoptimizer');
const { PNG } = require('pngjs');
const { default: decodeWebp, init: initWebp } = require('@jsquash/webp/decode.js');

const converted = new Set([
    'KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'EXT_texture_webp', 'KHR_mesh_quantization'
]);

function dequantizeMesh(document) {
    const extensions = document.getRoot().listExtensionsUsed();
    if (!extensions.some(extension => extension.extensionName === 'KHR_mesh_quantization')) return;
    const visited = new Set();
    for (const mesh of document.getRoot().listMeshes()) {
        for (const primitive of mesh.listPrimitives()) {
            for (const target of [primitive, ...primitive.listTargets()]) {
                for (const semantic of target.listSemantics()) {
                    if (!/^(POSITION|NORMAL|TANGENT|TEXCOORD_\d+)$/.test(semantic)) continue;
                    const accessor = target.getAttribute(semantic);
                    if (visited.has(accessor)) continue;
                    visited.add(accessor);
                    const source = accessor.getArray();
                    if (!source || source instanceof Float32Array) continue;
                    const type = accessor.getComponentType();
                    const values = accessor.getNormalized()
                        ? Float32Array.from(source, value => MathUtils.decodeNormalizedInt(value, type))
                        : Float32Array.from(source);
                    accessor.setArray(values).setNormalized(false);
                }
            }
        }
    }
}

async function normalize(input, output) {
    const [dracoWasm, webpWasm] = await Promise.all([
        readFile(join(__dirname, 'draco_decoder_gltf.wasm')),
        readFile(join(__dirname, 'webp_dec.wasm'))
    ]);
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
        'draco3d.decoder': await createDecoderModule({ wasmBinary: dracoWasm }),
        'meshopt.decoder': MeshoptDecoder
    });
    await MeshoptDecoder.ready;
    const document = await io.read(input);
    dequantizeMesh(document);
    const images = document.getRoot().listTextures().filter(texture => texture.getMimeType() === 'image/webp');
    if (images.length) {
        const wasm = await WebAssembly.compile(webpWasm);
        await initWebp(wasm);
        for (const texture of images) {
            const data = await decodeWebp(texture.getImage());
            texture.setImage(PNG.sync.write({
                width: data.width, height: data.height, data: Buffer.from(data.data)
            })).setMimeType('image/png');
        }
    }
    for (const extension of document.getRoot().listExtensionsUsed()) {
        if (converted.has(extension.extensionName)) extension.dispose();
    }
    await io.write(output, document);
}

normalize(process.argv[2], process.argv[3]).catch(error => {
    process.stderr.write(String(error.message || error) + '\n');
    process.exitCode = 1;
});
