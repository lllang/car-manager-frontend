# 车险续保平台管理后台

> 基于 Ant Design Pro 的车险续保平台管理后台系统

## 项目简介

这是车险续保平台的管理后台系统，提供品牌管理、车辆管理、估价管理、询价管理、活动管理、权益管理、用户管理等功能。

## 技术栈

- **框架**: React 19 + Ant Design Pro
- **UI组件**: Ant Design 5
- **构建工具**: Umi Max 4
- **状态管理**: Umi Model
- **请求库**: @umijs/max request
- **语言**: TypeScript

## 功能模块

### 1. 品牌管理 (`/brand`)
- 品牌列表查询（支持搜索、分页）
- 新增/编辑品牌
- 品牌上下架
- 删除品牌
- 经销商信息管理

### 2. 车辆管理 (`/vehicle`)
- 车辆列表查询（支持按品牌、车型搜索）
- 新增/编辑车辆信息
- 车辆上下架
- 设置/取消精选车辆
- 删除车辆

### 3. 旧车估价列表 (`/appraisal`)
- 估价列表查询（支持按手机号、状态搜索）
- 查看估价详情
- 更新跟进状态（未跟进/已跟进/已完成）
- 记录跟进人

### 4. 新车询价列表 (`/inquiry`)
- 询价列表查询（支持按手机号、状态搜索）
- 查看询价详情
- 更新处理状态（未处理/已联系/已完成）

### 5. 活动管理 (`/activity`)
- 活动列表查询（支持按名称、类型搜索）
- 新增/编辑活动（限时优惠、活动中心）
- 活动上下架
- 删除活动
- 设置活动时间和排序

### 6. 权益管理 (`/benefit`)
- 权益列表查询（支持按名称、类型搜索）
- 新增/编辑权益
- 权益上下架
- 删除权益
- 库存管理

### 7. 用户管理 (`/user-manage`)
- 用户列表查询（支持按昵称、手机号搜索）
- 查看用户详情

### 8. 权限管理 (`/permission`)
- 账号列表查询
- 查看账号角色和权限

## 快速开始

### 环境要求

- Node.js >= 20.0.0
- npm 或 yarn 或 pnpm

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run start:dev
```

服务将在 http://localhost:8000 启动

### 构建生产版本

```bash
npm run build
```

构建产物会在 `dist` 目录下

## 配置说明

### API代理配置

开发环境下，API请求会自动代理到后端服务：

```typescript
// config/proxy.ts
{
  dev: {
    '/api/': {
      target: 'http://localhost:8081',  // 后端服务地址
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
  },
}
```

### 路由配置

所有路由定义在 `config/routes.ts`：

```typescript
- /welcome - 欢迎页
- /brand - 品牌管理
- /vehicle - 车辆管理
- /appraisal - 旧车估价
- /inquiry - 新车询价
- /activity - 活动管理
- /benefit - 权益管理
- /user-manage - 用户管理
- /permission - 权限管理
```

## 登录信息

### 测试账号

- **用户名**: admin
- **密码**: admin123
- **角色**: 超级管理员
- **权限**: 所有功能

## API服务

### 类型定义

所有API类型定义在 `src/services/car/typings.d.ts`

### API接口

所有API接口封装在 `src/services/car/api.ts`

主要接口包括：

- **认证**: `adminLogin`, `adminLogout`, `getAdminInfo`
- **品牌**: `getBrandList`, `createBrand`, `updateBrand`, `deleteBrand`, `publishBrand`, `unpublishBrand`
- **车辆**: `getVehicleList`, `createVehicle`, `updateVehicle`, `deleteVehicle`, `publishVehicle`, `unpublishVehicle`, `setVehicleFeatured`
- **估价**: `getAppraisalList`, `getAppraisalDetail`, `updateAppraisalStatus`
- **询价**: `getInquiryList`, `getInquiryDetail`, `updateInquiryStatus`
- **活动**: `getActivityList`, `createActivity`, `updateActivity`, `deleteActivity`, `publishActivity`, `unpublishActivity`
- **权益**: `getBenefitList`, `createBenefit`, `updateBenefit`, `deleteBenefit`, `publishBenefit`, `unpublishBenefit`
- **用户**: `getUserList`, `getUserDetail`
- **账号**: `getAccountList`

## 项目结构

```
manager-frontend/
├── config/                 # 配置文件
│   ├── routes.ts          # 路由配置
│   ├── proxy.ts           # 代理配置
│   └── defaultSettings.ts # 默认设置
├── src/
│   ├── components/        # 公共组件
│   ├── pages/            # 页面组件
│   │   ├── user/         # 用户相关（登录）
│   │   ├── brand/        # 品牌管理
│   │   ├── vehicle/      # 车辆管理
│   │   ├── appraisal/    # 旧车估价
│   │   ├── inquiry/      # 新车询价
│   │   ├── activity/     # 活动管理
│   │   ├── benefit/      # 权益管理
│   │   ├── user-manage/  # 用户管理
│   │   ├── permission/   # 权限管理
│   │   └── Welcome.tsx   # 欢迎页
│   ├── services/         # API服务
│   │   └── car/          # 车险平台API
│   │       ├── api.ts    # API接口
│   │       └── typings.d.ts # 类型定义
│   └── locales/          # 国际化
│       └── zh-CN/        # 中文语言包
└── package.json
```

## 开发规范

### 代码风格

使用 Biome 进行代码检查和格式化：

```bash
npm run biome:lint
```

### TypeScript

项目使用 TypeScript 5.6，所有 API 接口都有完整的类型定义。

### 组件规范

- 使用 ProComponents 进行页面开发
- 使用 ProTable 进行列表展示
- 使用 ModalForm/DrawerForm 进行表单编辑
- 统一使用 message 进行消息提示

## 常见问题

### 1. 启动时端口被占用

修改端口：

```bash
PORT=8001 npm run start:dev
```

### 2. API请求失败

检查后端服务是否正常运行在 http://localhost:8081

### 3. 登录失败

确认使用正确的账号密码：admin / admin123

## 后续优化

- [ ] 添加更多的权限控制
- [ ] 完善图片上传功能
- [ ] 添加数据统计图表
- [ ] 优化移动端适配
- [ ] 添加更多的操作日志

## 相关文档

- [Ant Design Pro 文档](https://pro.ant.design/)
- [Umi Max 文档](https://umijs.org/)
- [Ant Design 文档](https://ant.design/)

## 联系我们

如有问题，请联系开发团队。

---

**版本**: v1.0.0  
**更新时间**: 2025-11-08

