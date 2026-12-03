#!/usr/bin/env node
/**
 * 构建后自检（只读：不修改文件、不执行 git 命令）
 * 用法：node verify.js
 * 检查：HTML 引用、内联脚本语法、工具页存在性、sitemap 一致性、无残留内联广告脚本
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const SKIP_DIRS = new Set(['.git', '.workbuddy', 'vendor', 'assets']);
const issues = [];

function walk(dir, out) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
}

const allFiles = [];
walk(ROOT, allFiles);
const htmlFiles = allFiles.filter(function (f) {
  return f.endsWith('.html') && !path.basename(f).startsWith('baidu_verify');
});

/* 1. HTML 结构与内联脚本 */
for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('rel="icon"')) issues.push(rel + ': 缺少 favicon 引用');
  if (!/assets\/theme\.css/.test(html)) issues.push(rel + ': 缺少 theme.css 引用');
  if (!html.includes('site-shared.js')) issues.push(rel + ': 缺少 site-shared.js 引用');
  if ((html.match(/data-site-footer/g) || []).length !== 1) {
    issues.push(rel + ': data-site-footer 占位数量异常');
  }
  if (/adsbygoogle\.js|gtm\.js\?id/.test(html)) {
    issues.push(rel + ': 存在残留的内联广告脚本');
  }

  // 本地引用的 css / js / 图片必须真实存在（拆分文件后容易写错路径）
  for (const m of html.matchAll(/<(script|link)\b[^>]*?(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const ref = m[2].split(/[?#]/)[0];
    if (!ref || /^(?:[a-z]+:)?\/\//i.test(ref) || ref.startsWith('data:') || ref.startsWith('#')) continue;
    const target = ref.startsWith('/') ? path.join(ROOT, ref) : path.resolve(path.dirname(file), ref);
    if (!fs.existsSync(target)) issues.push(rel + ': 引用的本地文件不存在 ' + m[2]);
  }

  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '';
    const code = m[2] || '';
    if (!code.trim()) continue;
    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (/type\s*=\s*["'](?:application\/ld\+json|application\/json|text\/template)/i.test(attrs)) continue;
    try {
      new Function(code);
    } catch (e) {
      issues.push(rel + ': JS 语法错误 ' + e.message);
    }
  }
}

/* 2. 独立 JS 文件语法 */
const scripts = [
  'tools.js', 'build.js', 'verify.js',
  'assets/site-shared.js', 'assets/nazhumi-backup.js', 'regex/worker.js',
  'domain-price/app.js', 'domain-price/coupons.js', 'domain-price/registrars.js'
];
for (const name of scripts) {
  const p = path.join(ROOT, name);
  if (!fs.existsSync(p)) {
    issues.push('缺少 ' + name);
    continue;
  }
  try {
    execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' });
  } catch (e) {
    issues.push(name + ': JS 语法错误 ' + String(e.stderr || e.message).trim().split('\n')[0]);
  }
}

/* 3. tools.js 里的工具页存在性与 sitemap 一致性 */
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'tools.js'), 'utf8'), ctx, { timeout: 2000 });
const tools = (ctx.window.SITE_DATA && ctx.window.SITE_DATA.tools) || [];
const links = [];
for (const tool of tools) {
  if (tool.soon || /^https?:\/\//i.test(String(tool.link || ''))) continue;
  const slug = String(tool.link || '').replace(/^\.\//, '').replace(/^\/+|\/+$/g, '');
  if (!slug) continue;
  if (!fs.existsSync(path.join(ROOT, slug, 'index.html'))) {
    issues.push('tools.js: 缺少页面 ' + tool.link);
  }
  links.push('https://xiaoxing365.top/' + slug + '/');
}

const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  issues.push('缺少 sitemap.xml');
} else {
  const locs = [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(function (m) { return m[1]; });
  for (const url of links) {
    if (!locs.includes(url)) issues.push('sitemap 缺少 ' + url);
  }
  for (const url of locs) {
    if (url === 'https://xiaoxing365.top/') continue;
    if (/\/(about|privacy|contact)\/$/.test(url)) continue;
    if (!links.includes(url)) issues.push('sitemap 多余 ' + url);
  }
  console.log('HTML 页面：' + htmlFiles.length + '，工具：' + tools.length + '，sitemap：' + locs.length);
}

if (issues.length) {
  console.log('自检发现 ' + issues.length + ' 个问题：');
  issues.forEach(function (i) { console.log('  - ' + i); });
} else {
  console.log('自检通过：引用、脚本语法、工具页与 sitemap 均正常。');
}
process.exitCode = issues.length ? 1 : 0;
