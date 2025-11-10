import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormDigit,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Image } from 'antd';
import React, { useRef, useState } from 'react';
import { getImageUrl } from '@/utils/image';
import {
  getBenefitList,
  createBenefit,
  updateBenefit,
  deleteBenefit,
  updateBenefitStatus,
  uploadFile,
} from '@/services/car/api';
import type { Benefit, BenefitRequest } from '@/services/car/typings';

const BenefitList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Benefit | undefined>();

  const benefitTypeEnum = {
    WASH: { text: '洗车', status: 'Success' },
    MAINTENANCE: { text: '保养', status: 'Processing' },
    INSURANCE: { text: '保险', status: 'Warning' },
    PARTNER: { text: '合作商', status: 'Default' },
    SELF: { text: '自有', status: 'Success' },
    DEALER: { text: '经销商', status: 'Processing' },
  };

  const columns: ProColumns<Benefit>[] = React.useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '权益名称',
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: '权益编码',
      dataIndex: 'code',
      search: false,
    },
    {
      title: '权益图片',
      dataIndex: 'image',
      search: false,
      width: 100,
      render: (_, record) => {
        if (!record.image) return '-';
        return (
          <Image
            src={getImageUrl(record.image)}
            alt="权益图片"
            width={60}
            height={60}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            preview={{
              src: getImageUrl(record.image),
            }}
          />
        );
      },
    },
    {
      title: '权益类型',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: benefitTypeEnum,
      render: (_, record) => {
        const type = benefitTypeEnum[record.type as keyof typeof benefitTypeEnum];
        return <Tag>{type?.text || record.type}</Tag>;
      },
    },
    {
      title: '库存',
      dataIndex: 'stock',
      search: false,
      width: 80,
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
                const res = await updateBenefitStatus(record.id, 1);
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
                const res = await updateBenefitStatus(record.id, 0);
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
              await deleteBenefit(record.id);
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
      <ProTable<Benefit>
        headerTitle="权益列表"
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
            新建权益
          </Button>,
        ]}
        request={async (params) => {
          const response = await getBenefitList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.name,
            type: params.type,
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

      <ModalForm<BenefitRequest>
        key={currentRow?.id || 'new'}
        title={currentRow ? '编辑权益' : '新建权益'}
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
                code: currentRow.code,
                type: currentRow.type,
                image: currentRow.image
                  ? [
                      {
                        uid: '-1',
                        name: 'image.png',
                        status: 'done',
                        url: getImageUrl(currentRow.image),
                      },
                    ]
                  : undefined,
                description: currentRow.description,
                stock: currentRow.stock,
              }
            : { stock: 0 }
        }
        onFinish={async (values: any) => {
          try {
            // 处理图片字段
            let imageUrl = '';
            if (values.image && Array.isArray(values.image) && values.image.length > 0) {
              const file = values.image[0];
              if (file.originFileObj) {
                // 新上传的文件
                const uploadRes = await uploadFile(file.originFileObj, 'benefits/');
                if (uploadRes.code === 200) {
                  imageUrl = uploadRes.data.fileUrl;
                }
              } else if (file.url) {
                // 已存在的文件
                imageUrl = file.url;
              }
            }

            const data = {
              ...values,
              image: imageUrl,
            };

            if (currentRow) {
              await updateBenefit(currentRow.id, data);
              message.success('更新成功');
            } else {
              await createBenefit(data);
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
          label="权益名称"
          rules={[{ required: true, message: '请输入权益名称' }]}
          placeholder="请输入权益名称"
        />
        <ProFormText
          name="code"
          label="权益编码"
          rules={[{ required: true, message: '请输入权益编码' }]}
          placeholder="请输入权益编码"
          disabled={!!currentRow}
        />
        <ProFormSelect
          name="type"
          label="权益类型"
          rules={[{ required: true, message: '请选择权益类型' }]}
          options={[
            { label: '洗车', value: 'WASH' },
            { label: '保养', value: 'MAINTENANCE' },
            { label: '保险', value: 'INSURANCE' },
            { label: '合作商', value: 'PARTNER' },
            { label: '自有', value: 'SELF' },
            { label: '经销商', value: 'DEALER' },
          ]}
        />
        <ProFormUploadButton
          name="image"
          label="权益图片"
          max={1}
          fieldProps={{
            name: 'file',
            listType: 'picture-card',
          }}
          extra="支持jpg、png格式，大小不超过2MB"
        />
        <ProFormTextArea
          name="description"
          label="权益描述"
          placeholder="请输入权益描述"
        />
        <ProFormDigit
          name="stock"
          label="库存数量"
          rules={[{ required: true, message: '请输入库存数量' }]}
          placeholder="请输入库存数量"
          fieldProps={{ precision: 0, min: 0 }}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default BenefitList;

