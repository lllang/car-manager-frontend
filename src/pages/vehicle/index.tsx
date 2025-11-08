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
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState, useEffect } from 'react';
import {
  getVehicleList,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  updateVehicleStatus,
  setVehicleFeatured,
  getBrandList,
  uploadFile,
} from '@/services/car/api';
import type { Vehicle, VehicleRequest, Brand } from '@/services/car/typings';

const VehicleList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Vehicle | undefined>();
  const [brands, setBrands] = useState<Brand[]>([]);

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
          onClick={() => {
            setCurrentRow(record);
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
                        url: currentRow.mainImage,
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
            // 处理图片字段
            let mainImageUrl = '';
            if (values.mainImage && Array.isArray(values.mainImage) && values.mainImage.length > 0) {
              const file = values.mainImage[0];
              if (file.originFileObj) {
                // 新上传的文件
                const uploadRes = await uploadFile(file.originFileObj, 'vehicles/');
                if (uploadRes.code === 200) {
                  mainImageUrl = uploadRes.data.fileUrl;
                }
              } else if (file.url) {
                // 已存在的文件
                mainImageUrl = file.url;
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
            
            if (currentRow) {
              await updateVehicle(currentRow.id, requestData);
              message.success('更新成功');
            } else {
              await createVehicle(requestData);
              message.success('创建成功');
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
            beforeUpload: async (file) => {
              try {
                const response = await uploadFile(file, 'vehicles/');
                if (response.code === 200) {
                  message.success('图片上传成功');
                  return response.data.accessUrl;
                } else {
                  message.error('上传失败');
                  return false;
                }
              } catch (error) {
                message.error('上传失败');
                return false;
              }
            },
          }}
          extra="支持jpg、png格式，大小不超过2MB"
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

