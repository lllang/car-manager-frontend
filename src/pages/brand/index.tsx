import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Image } from 'antd';
import React, { useRef, useState } from 'react';
import { getImageUrl } from '@/utils/image';
import {
  getBrandList,
  createBrand,
  updateBrand,
  deleteBrand,
  updateBrandStatus,
  uploadFile,
} from '@/services/car/api';
import type { Brand, BrandRequest } from '@/services/car/typings';

const BrandList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Brand | undefined>();

  const columns: ProColumns<Brand>[] = React.useMemo(() => [
    {
      title: '品牌ID',
      dataIndex: 'id',
      width: 80,
      search: false,
    },
    {
      title: '品牌名称',
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: '品牌Logo',
      dataIndex: 'logo',
      search: false,
      width: 100,
      render: (_, record) => {
        if (!record.logo) return '-';
        return (
          <Image
            src={getImageUrl(record.logo)}
            alt="品牌Logo"
            width={60}
            height={60}
            style={{ objectFit: 'contain', borderRadius: 4 }}
            preview={{
              src: getImageUrl(record.logo),
            }}
          />
        );
      },
    },
    {
      title: '经销商名称',
      dataIndex: 'dealerName',
      search: false,
      ellipsis: true,
    },
    {
      title: '经销商地址',
      dataIndex: 'dealerAddress',
      search: false,
      ellipsis: true,
      width: 200,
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
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 200,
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
        record.status === 0 ? (
          <a
            key="publish"
            onClick={async () => {
              try {
                const res = await updateBrandStatus(record.id, 1);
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
                const res = await updateBrandStatus(record.id, 0);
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
              await deleteBrand(record.id);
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
  ], []);

  return (
    <PageContainer>
      <ProTable<Brand>
        headerTitle="品牌列表"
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
            新建品牌
          </Button>,
        ]}
        request={async (params) => {
          const response = await getBrandList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.name,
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

      <ModalForm<BrandRequest>
        key={currentRow?.id || 'new'}
        title={currentRow ? '编辑品牌' : '新建品牌'}
        width={600}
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
                name: currentRow.name,
                logoUrl: currentRow.logo
                  ? [
                      {
                        uid: '-1',
                        name: 'logo.png',
                        status: 'done',
                        url: getImageUrl(currentRow.logo),
                      },
                    ]
                  : undefined,
                dealerName: currentRow.dealerName,
                dealerAddress: currentRow.dealerAddress,
                dealerPhone: currentRow.dealerContactPhone,
              }
            : {}
        }
        onFinish={async (values: any) => {
          try {
            // 处理图片字段
            let logoUrl = '';
            if (values.logoUrl && Array.isArray(values.logoUrl) && values.logoUrl.length > 0) {
              const file = values.logoUrl[0];
              if (file.originFileObj) {
                // 新上传的文件
                const uploadRes = await uploadFile(file.originFileObj, 'brands/');
                if (uploadRes.code === 200) {
                  logoUrl = uploadRes.data.fileUrl;
                }
              } else if (file.url) {
                // 已存在的文件
                logoUrl = file.url;
              }
            }

            const data = {
              ...values,
              logo: logoUrl,
            };
            delete data.logoUrl;

            if (currentRow) {
              await updateBrand(currentRow.id, data);
              message.success('更新成功');
            } else {
              await createBrand(data);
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
        <ProFormText
          name="name"
          label="品牌名称"
          rules={[{ required: true, message: '请输入品牌名称' }]}
          placeholder="请输入品牌名称"
        />
        <ProFormUploadButton
          name="logoUrl"
          label="品牌Logo"
          max={1}
          fieldProps={{
            name: 'file',
            listType: 'picture-card',
          }}
          extra="支持jpg、png格式，大小不超过2MB"
        />
        <ProFormText
          name="description"
          label="品牌描述"
          placeholder="请输入品牌描述"
        />
        <ProFormText
          name="dealerName"
          label="经销商名称"
          rules={[{ required: true, message: '请输入经销商名称' }]}
          placeholder="请输入经销商名称"
        />
        <ProFormText
          name="dealerAddress"
          label="经销商地址"
          rules={[{ required: true, message: '请输入经销商地址' }]}
          placeholder="请输入经销商地址"
        />
        <ProFormText
          name="dealerPhone"
          label="经销商电话"
          placeholder="请输入经销商电话"
        />
        <ProFormText
          name="dealerDescription"
          label="经销商描述"
          placeholder="请输入经销商描述"
        />
      </ModalForm>
    </PageContainer>
  );
};

export default BrandList;

