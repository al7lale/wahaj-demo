const home=require("./home.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const server = require("../lan.cjs")();
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    for (const mode of ["missing", "normal", "safe"]) {
      const page = await browser.newPage({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });
      const errors = [];
      page.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e.message);
      });
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 250));
      });
      await page.addInitScript((mode) => {
        const proto = WebGL2RenderingContext.prototype;
        const original = proto.shaderSource,
          read = proto.getQueryParameter;
        window.visibleBody = false;
        proto.getQueryParameter = function (q, key) {
          const answer = read.call(this, q, key);
          if (key === this.QUERY_RESULT && answer) window.visibleBody = true;
          return answer;
        };
        proto.shaderSource = function (shader, src) {
          // Simulate a driver that accepts the skinned vertex program yet emits no visible geometry.
          if (mode === "missing" && src.includes("#define USE_SKINNING") && src.includes("gl_Position")) {
            src = src.slice(0, src.lastIndexOf("}")) + "\ngl_Position=vec4(2.,2.,2.,1.);\n}";
          }
          return original.call(this, shader, src);
        };
      }, mode);
      await page.goto("http://127.0.0.1:" + server.address().port + "/?safe=" + Number(mode === "safe"));
      await page.click('[data-language="ar"]');
      await home.tap(page,"#start");
      await page.waitForFunction(
        (mode) =>
          mode === "normal" ? window.visibleBody : document.querySelector("#c").dataset.characters === "cpu",
        mode,
        { timeout: 40000 },
      );
      await page.tap("#btn-light");
      await page.waitForTimeout(750);
      if (process.env.CAPTURES) await page.screenshot({ path: process.env.CAPTURES + "/" + mode + ".png" });
      assert.deepEqual(errors, []);
      console.log(mode, "passed");
      await page.close();
    }
  } finally {
    server.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
