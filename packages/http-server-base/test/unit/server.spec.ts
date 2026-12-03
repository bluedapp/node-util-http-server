/* eslint-disable import/no-extraneous-dependencies */
import path from 'path'
import http from 'http'
import { expect } from 'chai'
import { createServer } from '../../src/index'

const port = 18080 + Math.floor(Math.random() * 100)

function post (url: string, body: Record<string, any>): Promise<{ status: number, body: string }> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body)
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: url,
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': Buffer.byteLength(data),
      },
    }, res => {
      let buf = ''
      res.on('data', chunk => { buf += chunk })
      res.on('end', () => resolve({ status: res.statusCode, body: buf }))
    })
    req.on('error', reject)
    req.end(data)
  })
}

describe('createServer', () => {
  before(done => {
    createServer({
      port,
      controllersPath: [path.join(__dirname, '..', 'fixtures')],
      success: () => done(),
    })
  })

  it('正常请求返回统一响应体', async () => {
    const res = await post('/demo1', { a: 1, b: 'hi' })
    const data = JSON.parse(res.body)

    expect(res.status).to.equal(200)
    expect(data.code).to.equal(200)
    expect(data.a).to.equal(1)
    expect(data.b).to.equal('hi')
  })

  it('缺少必填参数时按 errorOverriding 返回 403', async () => {
    const res = await post('/demo1', { b: 'hi' })
    const data = JSON.parse(res.body)

    expect(res.status).to.equal(403)
    expect(data.code).to.equal(403)
    expect(data.message).to.equal('未知错误，请检查您的网络')
  })

  it('@Body 裸对象参数可以正常透传', async () => {
    const res = await post('/demo1/demo2?c=x', { e: 'y' })
    const data = JSON.parse(res.body)

    expect(res.status).to.equal(200)
    expect(data.c).to.equal('x')
    expect(data.d.e).to.equal('y')
  })
})
