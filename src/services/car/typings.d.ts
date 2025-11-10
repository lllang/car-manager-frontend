/**
 * 车险续保平台API类型定义
 */

// 通用响应类型
export type Result<T> = {
  code: number;
  message: string;
  data: T;
};

// 分页响应类型
export type PageResult<T> = {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
};

// 管理员
export type Admin = {
  id: number;
  username: string;
  realName: string;
  phone: string;
  roleId: number;
  status: number;
  createTime: string;
  updateTime: string;
};

// 管理员账号请求
export type AdminAccountRequest = {
  username: string;
  password?: string;
  realName: string;
  phone?: string;
  roleId: number;
  status?: number;
};

// 登录请求
export type LoginRequest = {
  username: string;
  password: string;
};

// 登录响应
export type LoginResponse = {
  id: number;
  username: string;
  realName: string;
  roleId: number;
  permissions: string[];
};

// 品牌
export type Brand = {
  id: number;
  name: string;
  logo?: string;
  dealerName: string;
  dealerAddress: string;
  dealerContactName?: string;
  dealerContactPhone?: string;
  status: number;
  createTime: string;
  updateTime: string;
};

// 品牌请求
export type BrandRequest = {
  name: string;
  logoUrl?: string;
  description?: string;
  dealerName: string;
  dealerPhone?: string;
  dealerAddress: string;
  dealerDescription?: string;
};

// 车辆
export type Vehicle = {
  id: number;
  brandId: number;
  brandName?: string;
  model: string;
  guidePrice?: string;
  batteryCapacity?: string;
  endurance?: string;
  fastCharge?: string;
  slowCharge?: string;
  mainImage?: string;
  status: number;
  isFeatured: number;
  sortOrder: number;
  createTime: string;
  updateTime: string;
  images?: string[];
};

// 车辆图片
export type VehicleImage = {
  id: number;
  vehicleId: number;
  imageUrl: string;
  sortOrder: number;
  createTime: string;
};

// 车辆请求
export type VehicleRequest = {
  brandId: number;
  model: string;
  year?: number;
  color?: string;
  price?: number;
  originalPrice?: number;
  mileage?: number;
  transmission?: string;
  fuelType?: string;
  description?: string;
  featured?: boolean;
  displayOrder?: number;
  images?: string[];
  guidePrice?: string;
  batteryCapacity?: string;
  endurance?: string;
  fastCharge?: string;
  slowCharge?: string;
};

// 旧车估价
export type Appraisal = {
  id: number;
  userId?: number;
  phone: string;
  oldBrand?: string;
  intentionBrand?: string;
  purchaseYear?: string;
  region?: string;
  status: string;
  followerId?: number;
  followerName?: string;
  followTime?: string;
  remark?: string;
  createTime: string;
  updateTime: string;
};

// 估价状态更新请求
export type AppraisalStatusRequest = {
  status: string;
  followerName?: string;
  remark?: string;
};

// 新车询价
export type Inquiry = {
  id: number;
  userId?: number;
  vehicleId?: number;
  brandId?: number;
  phone: string;
  needExchange: number;  // 0-否, 1-是
  dealerName?: string;
  status: string;
  remark?: string;
  handlerId?: number;
  handlerName?: string;
  handleTime?: string;
  // 车辆信息冗余字段
  brandName?: string;
  vehicleModel?: string;
  vehiclePrice?: string;
  vehicleImage?: string;
  createTime: string;
  updateTime: string;
  vehicleInfo?: {
    brandName?: string;
    model?: string;
  };
};

// 询价状态更新请求
export type InquiryStatusRequest = {
  status: string;
  remark?: string;
};

// 活动
export type Activity = {
  id: number;
  name: string;
  type: string;
  image?: string;
  linkUrl?: string;
  vehicleId?: number;
  content?: string;
  status: number;
  startTime?: string;
  endTime?: string;
  sortOrder: number;
  createTime: string;
  updateTime: string;
};

// 活动请求
export type ActivityRequest = {
  name: string;
  type: string;
  image?: string;
  linkUrl?: string;
  vehicleId?: number;
  content?: string;
  status?: number;
  startTime?: string;
  endTime?: string;
  sortOrder?: number;
};

// 权益
export type Benefit = {
  id: number;
  name: string;
  code: string;
  type: string;
  image?: string;
  description?: string;
  stock: number;
  status: number;
  createTime: string;
  updateTime: string;
};

// 权益请求
export type BenefitRequest = {
  name: string;
  code: string;
  type: string;
  image?: string;
  description?: string;
  stock?: number;
  status?: number;
};

// C端用户
export type User = {
  id: number;
  openid: string;
  nickname?: string;
  avatar?: string;
  phone?: string;
  gender?: number;
  age?: number;
  address?: string;
  createTime: string;
  updateTime: string;
};

// 分页查询参数
export type PageParams = {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: number;
  brandId?: number;
  type?: string;
};

