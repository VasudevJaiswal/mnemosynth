// @ts-check
const esbuild = require('esbuild');

const isWatch = process.argv.includes('--watch');

/** @type {esbuild.BuildOptions} */
const webviewConfig = {
    entryPoints: ['webview/src/index.tsx'],
    bundle: true,
    outfile: 'out/webview/bundle.js',
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    sourcemap: true,
    minify: !isWatch,
    loader: {
        '.tsx': 'tsx',
        '.ts': 'ts',
        '.css': 'css',
    },
    define: {
        'process.env.NODE_ENV': isWatch ? '"development"' : '"production"',
    },
};

async function main() {
    if (isWatch) {
        const ctx = await esbuild.context(webviewConfig);
        await ctx.watch();
        console.log('[esbuild] Watching webview for changes...');
    } else {
        await esbuild.build(webviewConfig);
        console.log('[esbuild] Webview built successfully.');
    }
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
