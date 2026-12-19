const packageFile = Bun.file("dist/package.json");
const packageJson = await packageFile.json();

packageJson.main = "./ic10.cjs";
packageJson.exports["."] = {
	aot: packageJson.exports["."].aot,
	types: "./index.d.ts",
	import: "./index.js",
	require: "./ic10.cjs",
};
packageJson.files = [...new Set([...packageJson.files, "ic10.cjs", "ic10.umd.js"])];

await Bun.write(packageFile, `${JSON.stringify(packageJson, null, 2)}\n`);

export {};
