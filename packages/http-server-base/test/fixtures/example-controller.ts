import { JsonController, Post, BodyParam, Body, QueryParam } from '../../src/index'

// 用于 createServer 测试的路由夹具，覆盖常见的两种入参写法：
// 1. @BodyParam 必填校验
// 2. @Body 裸对象透传
@JsonController('/demo1')
export default class ExampleController {
  @Post()
  async demo1 (
    @BodyParam('a', { required: true }) a: number,
    @BodyParam('b', { required: true }) b: string,
  ) {
    return { a, b }
  }

  @Post('/demo2')
  async demo2 (@QueryParam('c') c: string, @Body() d: Record<string, any>) {
    return { c, d }
  }
}
