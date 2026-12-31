// The project's own promises: a short index with working links, and nothing from the workshop in a player's copy.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";

const root=new URL("../",import.meta.url),read=f=>readFileSync(new URL(f,root),"utf8");

test("the agent index stays short, and every link in the working documents opens",()=>{
 assert.ok(read("CLAUDE.md").split("\n").length<=80,"CLAUDE.md is an index: details belong in docs/WORKFLOW.md");
 for(const f of ["docs/DECISIONS.md","assets/balance.js","docs/WORKFLOW.md","npm test","npm run bench","Definition of done"])assert.ok(read("CLAUDE.md").includes(f),f);
 for(const doc of ["CLAUDE.md","docs/DECISIONS.md","docs/WORKFLOW.md","docs/ANIMATION_PREVIEW.md"])for(const [,link] of read(doc).matchAll(/\]\((?!https?:)([^)#]+)\)/g))
  assert.ok(existsSync(new URL(link,new URL(doc,root))),doc+" → "+link);
});

test("tools, benchmark and trial animations stay out of the offline cache, the Android app and the repository",()=>{
 const shipped=[...read("sw.js").matchAll(/["'`]\.\/([^"'`]+)["'`]/g)].map(m=>m[1]);
 assert.ok(shipped.length>150);
 assert.deepEqual(shipped.filter(f=>/^(tools|tests|docs|evidence|bench)|anim-preview|kaykit|quaternius/i.test(f)),[]);
 assert.match(read("android/build.gradle"),/include 'assets\/\*','models\/\*','icons\/icon-192\.png','index\.html'\r?\n/);
 const kept=execFileSync("git",["ls-files"],{cwd:root,encoding:"utf8"}).split("\n");
 assert.deepEqual(kept.filter(f=>/\.(glb|gltf|fbx)$/i.test(f)&&!/^models\//.test(f)),[]);
 assert.deepEqual(kept.filter(f=>/^(assets|models)\/.*(anim-preview|kaykit|quaternius|rig_medium|ual1)/i.test(f)),[]);
});

test("the Android app asks for no permission",()=>assert.doesNotMatch(read("android/src/main/AndroidManifest.xml"),/uses-permission/));
