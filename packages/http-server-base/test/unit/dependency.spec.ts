/* eslint-disable import/no-extraneous-dependencies */
import fs from 'fs'
import path from 'path'
import { expect } from 'chai'

const root = path.join(__dirname, '..', '..')

function installedVersion (pkg: string) {
  const pkgPath = path.join(root, 'node_modules', pkg, 'package.json')
  return JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version
}

function majorMinor (version: string) {
  const [major, minor] = version.split('.').map(Number)
  return major * 100 + minor
}

// CVE-2019-18413 的修复基线：
// routing-controllers 从 0.8 起把 class-validator/class-transformer 降级为 peerDependency，
// 这里用 0.10.2 + class-validator 0.14.x，保证依赖树里只有一份安全版本。
describe('dependency baseline', () => {
  it('routing-controllers 不低于 0.10', () => {
    expect(majorMinor(installedVersion('routing-controllers'))).to.be.at.least(10)
  })

  it('class-validator 不低于 0.14', () => {
    expect(majorMinor(installedVersion('class-validator'))).to.be.at.least(14)
  })

  it('class-transformer 不低于 0.5', () => {
    expect(majorMinor(installedVersion('class-transformer'))).to.be.at.least(5)
  })

  it('routing-controllers 下不再嵌套旧的 class-validator', () => {
    const nested = path.join(root, 'node_modules/routing-controllers/node_modules/class-validator')

    expect(fs.existsSync(nested)).to.equal(false)
  })
})
