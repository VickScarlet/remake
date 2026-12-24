function compress(raw: string) {
    const rawBytes = new TextEncoder().encode(raw)
    const compressed = Bun.gzipSync(rawBytes, { level: 9 })
    const base64 = Buffer.from(compressed).toString('base64')
    return `await (async function(){
        return await new Response(
            new Blob([
                Uint8Array.from(atob(
                    '${base64}'
                ), (c) => c.charCodeAt(0))
            ]).stream()
            .pipeThrough(new DecompressionStream('gzip'))
        ).text()
    }())`
}

async function process(inputPath: string, outputPath: string) {
    const file = await Bun.file(inputPath).text()
    const match = file.match(/JSON\.parse\(\s*('(?:\\'|[^'])*')\s*\)/s)
    if (!match) return
    const raw = match[1]!
    // oxlint-disable-next-line typescript/no-implied-eval
    const json = new Function(`return ${raw}`)() as string
    await Bun.write(outputPath, file.replace(raw, compress(json)))
}

for await (const file of new Bun.Glob('**/*.ts').scan('dist')) {
    const path = `dist/${file}`
    try {
        await process(path, path)
        console.log(`✅ Compressed ${path}`)
    } catch (err) {
        console.log(`⏭️ Skipped ${path}: ${(err as Error).message}`)
    }
}
