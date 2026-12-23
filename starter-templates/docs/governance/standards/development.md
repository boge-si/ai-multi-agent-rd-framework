# 阶段 2 执行标准：技术方案设计与受控编码自测（Development Standard）

> 主责角色：`{{TECH_LEAD_AGENT}}`（Tech Lead / 开发者） | 模板：[`specs/_templates/plan.md`](../../../specs/_templates/plan.md)

## 1. `plan.md` 四大必含要素

1. **基准与复用清单**：记录基准 40 位 Commit SHA、明确不修改范围，并按「直接复用 → 扩展公共组件/底座 → 抽取公共能力 → 模块私有逻辑」四步给出复用方案；
2. **契约与容错设计**：中英对齐的数据表/接口契约、事务边界（**事务内严禁包含远程网络调用**）、并发锁与外部接口超时/未知态幂等保护；
3. **已知风险台账对照**：逐项记录 [`INDEX.md` §6](../../business-rules/INDEX.md#6-已知生产风险备查与终审裁决总表) 相关备查项的避坑措施，确保零越界改动；
4. **实施顺序与一键回滚**：列出精确变更文件清单、`BR/AC` 实现映射、代码 `git revert` 与 SQL 保数据可验证回滚预案。

---

## 2. 生产级编码六大硬约束

1. **分支隔离与零夹带**：严禁修改 `{{MAIN_BRANCH}}`，改动严格限定于 `plan.md §2` 清单，零顺手重构、零未审批依赖；
2. **前后端权限对称**：前端隐藏按钮绝不能替代后端方法级鉴权与数据范围隔离；
3. **SQL 安全与历史只读**：全参数化查询防注入；历史冻结迁移（`{{FROZEN_SQL_RANGE}}`）永久只读；新增递增迁移需含审计字段并附独立回滚脚本；
4. **敏感信息保护**：严禁日志打印或响应回显密钥、Token、明文密码及未脱敏个人敏感信息；CSV/表格导出须做防公式注入转义；
5. **文档同步**：按要求落实 `{{UI_GUIDE_SYNC_NOTE}}`；
6. **严禁猜口径**：遇业务规则缺失或矛盾立即挂起反馈 `{{PM_AGENT}}`。

---

## 3. 提审最低自测门禁

提审前必须按变更端实跑并贴出完整退出码与摘要（`-DskipTests` 打包**不可替代**测试证据）：
- 后端测试与构建：`{{BACKEND_TEST_CMD}}` ｜ `{{BACKEND_BUILD_CMD}}`
- 前端测试与构建：`{{FRONTEND_TEST_CMD}}` ｜ `{{FRONTEND_BUILD_CMD}}`
- 只读治理与 Spec 门禁：`node scripts/harness/check-governance-and-specs.mjs --spec specs/<REQ-ID>-<short-name>`
