/* 将 data/*.json 同步为小程序可直接 require 的 data/*.js 模块
 * 每次修改 data/*.json 后运行：node scripts/sync-data.js
 */
const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', 'data')
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  const out = path.join(dir, f.replace(/\.json$/, '.js'))
  fs.writeFileSync(out, 'module.exports = ' + JSON.stringify(data, null, 2) + '\n')
}
console.log('synced ' + files.length + ' data modules')
