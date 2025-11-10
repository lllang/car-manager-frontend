import { PlusOutlined, StarOutlined, StarFilled } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormSwitch,
  ProFormDigit,
  ProFormTextArea,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Image } from 'antd';
import React, { useRef, useState, useEffect } from 'react';
import { getImageUrl } from '@/utils/image';
import {
  getVehicleList,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  updateVehicleStatus,
  setVehicleFeatured,
  getBrandList,
  uploadFile,
  getVehicleImages,
  saveVehicleImages,
} from '@/services/car/api';
import type { Vehicle, VehicleRequest, Brand, VehicleImage } from '@/services/car/typings';

const VehicleList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Vehicle | undefined>();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [vehicleImages, setVehicleImages] = useState<VehicleImage[]>([]);

  // 加载品牌列表
  useEffect(() => {
    const loadBrands = async () => {
      try {
        const response = await getBrandList({ page: 1, pageSize: 100 });
        if (response.code === 200) {
          setBrands(response.data.list);
        }
      } catch (error) {
        console.error('加载品牌列表失败', error);
      }
    };
    loadBrands();
  }, []);

  // 将 columns 定义移到 useMemo 中，避免每次渲染都重新创建
  const columns: ProColumns<Vehicle>[] = React.useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '品牌',
      dataIndex: 'brandId',
      valueType: 'select',
      valueEnum: brands.reduce((acc, brand) => {
        acc[brand.id] = { text: brand.name };
        return acc;
      }, {} as Record<number, { text: string }>),
      render: (_, record) => {
        const brand = brands.find((b) => b.id === record.brandId);
        return brand?.name || '-';
      },
    },
    {
      title: '车型',
      dataIndex: 'model',
      ellipsis: true,
    },
    {
      title: '车辆图片',
      dataIndex: 'mainImage',
      search: false,
      width: 100,
      render: (_, record) => {
        if (!record.mainImage) return '-';
        return (
          <Image
            src={getImageUrl(record.mainImage)}
            alt="车辆图片"
            width={60}
            height={60}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            preview={{
              src: getImageUrl(record.mainImage),
            }}
          />
        );
      },
    },
    {
      title: '指导价',
      dataIndex: 'guidePrice',
      search: false,
      ellipsis: true,
    },
    {
      title: '精选',
      dataIndex: 'isFeatured',
      valueType: 'select',
      valueEnum: {
        0: { text: '否', status: 'Default' },
        1: { text: '是', status: 'Success' },
      },
      render: (_, record) => (
        <span>
          {record.isFeatured === 1 ? (
            <StarFilled style={{ color: '#faad14' }} />
          ) : (
            <StarOutlined />
          )}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: {
        0: { text: '已下架', status: 'Default' },
        1: { text: '已上架', status: 'Success' },
      },
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'default'}>
          {record.status === 1 ? '已上架' : '已下架'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 160,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 240,
      render: (_, record) => [
        <a
          key="edit"
          onClick={async () => {
            setCurrentRow(record);
            // 加载车辆图片
            if (record.id) {
              try {
                const res = await getVehicleImages(record.id);
                if (res.code === 200) {
                  setVehicleImages(res.data);
                }
              } catch (error) {
                console.error('加载车辆图片失败', error);
              }
            }
            setModalVisible(true);
          }}
        >
          编辑
        </a>,
        <a
          key="featured"
          onClick={async () => {
            try {
              await setVehicleFeatured(record.id, record.isFeatured === 0);
              message.success(record.isFeatured === 0 ? '已设为精选' : '已取消精选');
              actionRef.current?.reload();
            } catch (error) {
              message.error('操作失败');
            }
          }}
        >
          {record.isFeatured === 0 ? '设为精选' : '取消精选'}
        </a>,
        record.status === 0 ? (
          <a
            key="publish"
            onClick={async () => {
              try {
                const res = await updateVehicleStatus(record.id, 1);
                if (res.code === 200) {
                  message.success('上架成功');
                  actionRef.current?.reload();
                } else {
                  message.error(res.message || '上架失败');
                }
              } catch (error) {
                message.error('上架失败');
              }
            }}
          >
            上架
          </a>
        ) : (
          <a
            key="unpublish"
            onClick={async () => {
              try {
                const res = await updateVehicleStatus(record.id, 0);
                if (res.code === 200) {
                  message.success('下架成功');
                  actionRef.current?.reload();
                } else {
                  message.error(res.message || '下架失败');
                }
              } catch (error) {
                message.error('下架失败');
              }
            }}
          >
            下架
          </a>
        ),
        <Popconfirm
          key="delete"
          title="确定要删除吗？"
          onConfirm={async () => {
            try {
              await deleteVehicle(record.id);
              message.success('删除成功');
              actionRef.current?.reload();
            } catch (error) {
              message.error('删除失败');
            }
          }}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ], [brands]);

  return (
    <PageContainer>
      <ProTable<Vehicle>
        headerTitle="车辆列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setModalVisible(true);
            }}
          >
            新建车辆
          </Button>,
        ]}
        request={async (params) => {
          const response = await getVehicleList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.model,
            brandId: params.brandId,
            status: params.status,
          });

          if (response.code === 200) {
            return {
              data: response.data.list,
              success: true,
              total: response.data.total,
            };
          }
          return {
            data: [],
            success: false,
            total: 0,
          };
        }}
        columns={columns}
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
        }}
      />

      <ModalForm<VehicleRequest>
        key={currentRow?.id || 'new'}
        title={currentRow ? '编辑车辆' : '新建车辆'}
        width={700}
        open={modalVisible}
        modalProps={{
          destroyOnClose: true,
        }}
        onOpenChange={(visible) => {
          setModalVisible(visible);
          if (!visible) {
            setCurrentRow(undefined);
            setVehicleImages([]);
          }
        }}
        initialValues={
          currentRow
            ? {
                brandId: currentRow.brandId,
                model: currentRow.model,
                guidePrice: currentRow.guidePrice,
                batteryCapacity: currentRow.batteryCapacity,
                endurance: currentRow.endurance,
                fastCharge: currentRow.fastCharge,
                slowCharge: currentRow.slowCharge,
                mainImage: currentRow.mainImage
                  ? [
                      {
                        uid: '-1',
                        name: 'image.png',
                        status: 'done',
                        url: getImageUrl(currentRow.mainImage),
                      },
                    ]
                  : undefined,
                featured: currentRow.isFeatured === 1,
                displayOrder: currentRow.sortOrder,
              }
            : { featured: false, displayOrder: 0 }
        }
        onFinish={async (values: any) => {
          try {
            // 处理主图字段
            let mainImageUrl = '';
            if (values.mainImage && Array.isArray(values.mainImage) && values.mainImage.length > 0) {
              const file = values.mainImage[0];
              if (file.response) {
                // customRequest 上传成功的文件，response 就是 fileUrl
                mainImageUrl = file.response;
              } else if (file.url) {
                // 已存在的文件，从完整URL中提取相对路径
                const urlParts = file.url.split('/files/');
                if (urlParts.length > 1) {
                  mainImageUrl = urlParts[1];
                }
              }
            }
            
            // 处理其他图片
            const otherImageUrls: string[] = [];
            if (values.otherImages && Array.isArray(values.otherImages)) {
              for (const file of values.otherImages) {
                if (file.response) {
                  // customRequest 上传成功的文件，response 就是 fileUrl（相对路径）
                  otherImageUrls.push(file.response);
                } else if (file.url) {
                  // 已存在的文件（从详情加载来的）
                  // 从完整URL中提取相对路径
                  const urlParts = file.url.split('/files/');
                  if (urlParts.length > 1) {
                    otherImageUrls.push(urlParts[1]);
                  }
                }
              }
            }
            
            // 字段映射：featured -> isFeatured, displayOrder -> sortOrder
            const requestData = {
              ...values,
              mainImage: mainImageUrl,
              isFeatured: values.featured ? 1 : 0,
              sortOrder: values.displayOrder || 0,
            };
            delete requestData.featured;
            delete requestData.displayOrder;
            delete requestData.otherImages;
            
            let vehicleId = currentRow?.id;
            if (currentRow) {
              await updateVehicle(currentRow.id, requestData);
              message.success('更新成功');
            } else {
              const res = await createVehicle(requestData);
              vehicleId = res.data;
              message.success('创建成功');
            }
            
            // 保存车辆其他图片
            if (vehicleId && otherImageUrls.length > 0) {
              await saveVehicleImages(vehicleId, otherImageUrls);
            }
            
            setModalVisible(false);
            actionRef.current?.reload();
            return true;
          } catch (error) {
            message.error(currentRow ? '更新失败' : '创建失败');
            return false;
          }
        }}
      >
        <ProFormSelect
          name="brandId"
          label="所属品牌"
          rules={[{ required: true, message: '请选择品牌' }]}
          options={brands.map((brand) => ({
            label: brand.name,
            value: brand.id,
          }))}
          placeholder="请选择品牌"
        />
        <ProFormText
          name="model"
          label="车型"
          rules={[{ required: true, message: '请输入车型' }]}
          placeholder="请输入车型，如：奔驰E300L"
        />
        <ProFormText
          name="guidePrice"
          label="指导价"
          placeholder="请输入指导价，如：45.80万"
        />
        <ProFormText
          name="batteryCapacity"
          label="电池容量"
          placeholder="请输入电池容量，如：70kWh"
        />
        <ProFormText
          name="endurance"
          label="续航"
          placeholder="请输入续航里程，如：600km"
        />
        <ProFormText
          name="fastCharge"
          label="快充时间"
          placeholder="请输入快充时间，如：30分钟"
        />
        <ProFormText
          name="slowCharge"
          label="慢充时间"
          placeholder="请输入慢充时间，如：8小时"
        />
        <ProFormUploadButton
          name="mainImage"
          label="车辆主图"
          max={1}
          fieldProps={{
            name: 'file',
            listType: 'picture-card',
            customRequest: async ({ file, onSuccess, onError }) => {
              try {
                const response = await uploadFile(file as File, 'vehicles/');
                if (response.code === 200) {
                  message.success('图片上传成功');
                  // onSuccess 的第一个参数会被设置为 response 字段
                  onSuccess?.(response.data.fileUrl);
                } else {
                  message.error('上传失败');
                  onError?.(new Error('上传失败'));
                }
              } catch (error) {
                message.error('上传失败');
                onError?.(error as Error);
              }
            },
          }}
          extra="支持jpg、png格式，大小不超过2MB"
        />
        <ProFormUploadButton
          name="otherImages"
          label="车辆其他图片"
          max={9}
          fieldProps={{
            name: 'file',
            listType: 'picture-card',
            multiple: true,
            defaultFileList: vehicleImages.map((img) => ({
              uid: String(img.id),
              name: img.imageUrl.split('/').pop() || '',
              status: 'done',
              url: getImageUrl(img.imageUrl),
              thumbUrl: getImageUrl(img.imageUrl),
              response: img.imageUrl, // 保存相对路径
            })),
            customRequest: async ({ file, onSuccess, onError }) => {
              try {
                const response = await uploadFile(file as File, 'vehicles/');
                if (response.code === 200) {
                  message.success('图片上传成功');
                  // onSuccess 的第一个参数会被设置为 response 字段
                  onSuccess?.(response.data.fileUrl);
                } else {
                  message.error('上传失败');
                  onError?.(new Error('上传失败'));
                }
              } catch (error) {
                message.error('上传失败');
                onError?.(error as Error);
              }
            },
          }}
          extra="最多可上传9张图片，支持jpg、png格式"
        />
        <ProFormTextArea
          name="description"
          label="车辆描述"
          placeholder="请输入车辆描述"
        />
        <ProFormSwitch
          name="featured"
          label="是否精选"
          checkedChildren="是"
          unCheckedChildren="否"
        />
        <ProFormDigit
          name="displayOrder"
          label="排序权重"
          placeholder="数字越大越靠前"
          fieldProps={{ precision: 0 }}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default VehicleList;

