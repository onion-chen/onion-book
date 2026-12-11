---
title: "Gin 的 JWT 中间件设计"
description: "在 Gin 中实现可测试的 JWT 鉴权中间件与统一错误响应。"
pubDate: 2026-10-21
category: backend
tags: ["Go", "JWT"]
featured: false
---

鉴权的代码一旦写散，测试就会变得昂贵。把 JWT 校验收进一个职责单一的中间件，让业务处理器只关心已经通过校验的身份信息，是 Gin 项目里性价比最高的一次重构。

## 中间件应该做什么

中间件只负责三件事：从请求头提取令牌、校验签名与有效期、把解析出的身份写入上下文。它不应该查询数据库，也不应该决定某个接口是否允许访问，那些属于业务层的职责。边界清楚之后，中间件可以脱离路由独立测试。

## 一个可测试的实现

把令牌解析函数作为依赖注入，测试时替换成伪造实现，就能覆盖缺令牌、过期、签名错误等分支：

```go
func Auth(parse func(string) (Claims, error)) gin.HandlerFunc {
	return func(c *gin.Context) {
		token := strings.TrimPrefix(c.GetHeader("Authorization"), "Bearer ")
		if token == "" {
			c.AbortWithStatusJSON(401, gin.H{"error": "missing token"})
			return
		}
		claims, err := parse(token)
		if err != nil {
			c.AbortWithStatusJSON(401, gin.H{"error": "invalid token"})
			return
		}
		c.Set("claims", claims)
		c.Next()
	}
}
```

## 统一错误响应

错误结构一旦统一，客户端处理逻辑就能复用。中间件里提前返回的响应用同一套字段与状态码约定，业务处理器抛出的错误也交给统一的错误处理函数收口，避免同一类失败出现两种格式。这样前端只需要写一处兜底逻辑。
