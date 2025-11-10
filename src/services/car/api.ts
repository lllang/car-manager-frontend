/**
 * 车险续保平台API服务
 */

import { request } from '@umijs/max';
import type {
  Result,
  PageResult,
  LoginRequest,
  LoginResponse,
  Brand,
  BrandRequest,
  Vehicle,
  VehicleRequest,
  Appraisal,
  AppraisalStatusRequest,
  Inquiry,
  InquiryStatusRequest,
  Activity,
  ActivityRequest,
  Benefit,
  BenefitRequest,
  User,
  Admin,
  PageParams,
} from './typings';

// ==================== 认证相关 ====================

/** 管理员登录 */
export async function adminLogin(data: LoginRequest) {
  return request<Result<LoginResponse>>('/api/admin/login', {
    method: 'POST',
    data,
  });
}

/** 退出登录 */
export async function adminLogout() {
  return request<Result<void>>('/api/admin/logout', {
    method: 'POST',
  });
}

/** 获取当前管理员信息 */
export async function getAdminInfo() {
  return request<Result<LoginResponse>>('/api/admin/info', {
    method: 'GET',
  });
}

// ==================== 品牌管理 ====================

/** 品牌列表 */
export async function getBrandList(params: PageParams) {
  return request<Result<PageResult<Brand>>>('/api/admin/brand/list', {
    method: 'GET',
    params,
  });
}

/** 品牌详情 */
export async function getBrandDetail(id: number) {
  return request<Result<Brand>>(`/api/admin/brand/${id}`, {
    method: 'GET',
  });
}

/** 创建品牌 */
export async function createBrand(data: BrandRequest) {
  return request<Result<number>>('/api/admin/brand', {
    method: 'POST',
    data,
  });
}

/** 更新品牌 */
export async function updateBrand(id: number, data: BrandRequest) {
  return request<Result<void>>(`/api/admin/brand/${id}`, {
    method: 'PUT',
    data,
  });
}

/** 删除品牌 */
export async function deleteBrand(id: number) {
  return request<Result<void>>(`/api/admin/brand/${id}`, {
    method: 'DELETE',
  });
}

/** 更新品牌状态（上架/下架） */
export async function updateBrandStatus(id: number, status: number) {
  return request<Result<void>>(`/api/admin/brand/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

// ==================== 车辆管理 ====================

/** 车辆列表 */
export async function getVehicleList(params: PageParams) {
  return request<Result<PageResult<Vehicle>>>('/api/admin/vehicle/list', {
    method: 'GET',
    params,
  });
}

/** 车辆详情 */
export async function getVehicleDetail(id: number) {
  return request<Result<Vehicle>>(`/api/admin/vehicle/${id}`, {
    method: 'GET',
  });
}

/** 创建车辆 */
export async function createVehicle(data: VehicleRequest) {
  return request<Result<number>>('/api/admin/vehicle', {
    method: 'POST',
    data,
  });
}

/** 更新车辆 */
export async function updateVehicle(id: number, data: VehicleRequest) {
  return request<Result<void>>(`/api/admin/vehicle/${id}`, {
    method: 'PUT',
    data,
  });
}

/** 删除车辆 */
export async function deleteVehicle(id: number) {
  return request<Result<void>>(`/api/admin/vehicle/${id}`, {
    method: 'DELETE',
  });
}

/** 更新车辆状态（上架/下架） */
export async function updateVehicleStatus(id: number, status: number) {
  return request<Result<void>>(`/api/admin/vehicle/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

/** 设置精选 */
export async function setVehicleFeatured(id: number, featured: boolean) {
  return request<Result<void>>(`/api/admin/vehicle/${id}/featured`, {
    method: 'PUT',
    data: { featured },
  });
}

/** 获取车辆图片列表 */
export async function getVehicleImages(id: number) {
  return request<Result<VehicleImage[]>>(`/api/admin/vehicle/${id}/images`, {
    method: 'GET',
  });
}

/** 保存车辆图片 */
export async function saveVehicleImages(id: number, imageUrls: string[]) {
  return request<Result<void>>(`/api/admin/vehicle/${id}/images`, {
    method: 'POST',
    data: imageUrls,
  });
}

/** 删除车辆图片 */
export async function deleteVehicleImage(vehicleId: number, imageId: number) {
  return request<Result<void>>(`/api/admin/vehicle/${vehicleId}/images/${imageId}`, {
    method: 'DELETE',
  });
}

// ==================== 旧车估价管理 ====================

/** 估价列表 */
export async function getAppraisalList(params: PageParams) {
  return request<Result<PageResult<Appraisal>>>('/api/admin/appraisal/list', {
    method: 'GET',
    params,
  });
}

/** 估价详情 */
export async function getAppraisalDetail(id: number) {
  return request<Result<Appraisal>>(`/api/admin/appraisal/${id}`, {
    method: 'GET',
  });
}

/** 跟进估价（开始跟进） */
export async function followAppraisal(id: number, remark?: string) {
  return request<Result<void>>(`/api/admin/appraisal/${id}/follow`, {
    method: 'PUT',
    params: { remark },
  });
}

/** 更新估价状态 */
export async function updateAppraisalStatus(id: number, status: string) {
  return request<Result<void>>(`/api/admin/appraisal/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

/** 更新估价备注 */
export async function updateAppraisalRemark(id: number, remark?: string) {
  return request<Result<void>>(`/api/admin/appraisal/${id}/remark`, {
    method: 'PUT',
    params: { remark },
  });
}

// ==================== 新车询价管理 ====================

/** 询价列表 */
export async function getInquiryList(params: PageParams) {
  return request<Result<PageResult<Inquiry>>>('/api/admin/inquiry/list', {
    method: 'GET',
    params,
  });
}

/** 询价详情 */
export async function getInquiryDetail(id: number) {
  return request<Result<Inquiry>>(`/api/admin/inquiry/${id}`, {
    method: 'GET',
  });
}

/** 更新询价状态和备注 */
export async function updateInquiryStatus(id: number, data: InquiryStatusRequest) {
  return request<Result<void>>(`/api/admin/inquiry/${id}`, {
    method: 'PUT',
    params: data,
  });
}

// ==================== 活动管理 ====================

/** 活动列表 */
export async function getActivityList(params: PageParams) {
  return request<Result<PageResult<Activity>>>('/api/admin/activity/list', {
    method: 'GET',
    params,
  });
}

/** 活动详情 */
export async function getActivityDetail(id: number) {
  return request<Result<Activity>>(`/api/admin/activity/${id}`, {
    method: 'GET',
  });
}

/** 创建活动 */
export async function createActivity(data: ActivityRequest) {
  return request<Result<number>>('/api/admin/activity', {
    method: 'POST',
    data,
  });
}

/** 更新活动 */
export async function updateActivity(id: number, data: ActivityRequest) {
  return request<Result<void>>(`/api/admin/activity/${id}`, {
    method: 'PUT',
    data,
  });
}

/** 删除活动 */
export async function deleteActivity(id: number) {
  return request<Result<void>>(`/api/admin/activity/${id}`, {
    method: 'DELETE',
  });
}

/** 更新活动状态（上架/下架） */
export async function updateActivityStatus(id: number, status: number) {
  return request<Result<void>>(`/api/admin/activity/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

// ==================== 权益管理 ====================

/** 权益列表 */
export async function getBenefitList(params: PageParams) {
  return request<Result<PageResult<Benefit>>>('/api/admin/benefit/list', {
    method: 'GET',
    params,
  });
}

/** 权益详情 */
export async function getBenefitDetail(id: number) {
  return request<Result<Benefit>>(`/api/admin/benefit/${id}`, {
    method: 'GET',
  });
}

/** 创建权益 */
export async function createBenefit(data: BenefitRequest) {
  return request<Result<number>>('/api/admin/benefit', {
    method: 'POST',
    data,
  });
}

/** 更新权益 */
export async function updateBenefit(id: number, data: BenefitRequest) {
  return request<Result<void>>(`/api/admin/benefit/${id}`, {
    method: 'PUT',
    data,
  });
}

/** 删除权益 */
export async function deleteBenefit(id: number) {
  return request<Result<void>>(`/api/admin/benefit/${id}`, {
    method: 'DELETE',
  });
}

/** 更新权益状态（上架/下架） */
export async function updateBenefitStatus(id: number, status: number) {
  return request<Result<void>>(`/api/admin/benefit/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

// ==================== 用户管理 ====================

/** 用户列表 */
export async function getUserList(params: PageParams) {
  return request<Result<PageResult<User>>>('/api/admin/user/list', {
    method: 'GET',
    params,
  });
}

/** 用户详情 */
export async function getUserDetail(id: number) {
  return request<Result<User>>(`/api/admin/user/${id}`, {
    method: 'GET',
  });
}

// ==================== 权限管理（账号管理） ====================

/** 账号列表 */
export async function getAccountList(params: PageParams) {
  return request<Result<PageResult<Admin>>>('/api/admin/account/list', {
    method: 'GET',
    params,
  });
}

/** 创建管理员账号 */
export async function createAccount(data: AdminAccountRequest) {
  return request<Result<void>>('/api/admin/account', {
    method: 'POST',
    data,
  });
}

/** 更新管理员账号 */
export async function updateAccount(id: number, data: AdminAccountRequest) {
  return request<Result<void>>(`/api/admin/account/${id}`, {
    method: 'PUT',
    data,
  });
}

/** 删除管理员账号 */
export async function deleteAccount(id: number) {
  return request<Result<void>>(`/api/admin/account/${id}`, {
    method: 'DELETE',
  });
}

/** 更新管理员状态 */
export async function updateAccountStatus(id: number, status: number) {
  return request<Result<void>>(`/api/admin/account/${id}/status`, {
    method: 'PUT',
    params: { status },
  });
}

/** 重置管理员密码 */
export async function resetAccountPassword(id: number) {
  return request<Result<void>>(`/api/admin/account/${id}/reset-password`, {
    method: 'PUT',
  });
}

// ==================== 公共接口 ====================

/** 文件上传 */
export async function uploadFile(file: File, path: string = 'images/') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('path', path);
  return request<Result<{ fileUrl: string; accessUrl: string }>>('/api/common/upload', {
    method: 'POST',
    data: formData,
    requestType: 'form',
  });
}

/** 发送短信验证码 */
export async function sendSmsCode(phone: string) {
  return request<Result<void>>('/api/common/sms/send', {
    method: 'POST',
    data: { phone },
  });
}

