import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  DrawerForm,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { Button, message, Tag, Descriptions } from 'antd';
import React, { useRef, useState } from 'react';
import {
  getAppraisalList,
  updateAppraisalStatus,
} from '@/services/car/api';
import type { Appraisal, AppraisalStatusRequest } from '@/services/car/typings';

const AppraisalList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Appraisal | undefined>();

  const statusEnum = {
    0: { text: '未跟进', status: 'Default' },
    1: { text: '已跟进', status: 'Processing' },
    2: { text: '已完成', status: 'Success' },
  };

  const columns: ProColumns<Appraisal>[] = React.useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      copyable: true,
    },
    {
      title: '旧车品牌',
      dataIndex: 'oldBrand',
      search: false,
    },
    {
      title: '意向品牌',
      dataIndex: 'intendedBrand',
      search: false,
    },
    {
      title: '购入年份',
      dataIndex: 'purchaseYear',
      search: false,
      width: 100,
    },
    {
      title: '所在地区',
      dataIndex: 'region',
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: statusEnum,
      render: (_, record) => {
        const status = statusEnum[record.status as keyof typeof statusEnum];
        const colorMap = { Default: 'default', Processing: 'processing', Success: 'success' };
        return (
          <Tag color={colorMap[status.status as keyof typeof colorMap]}>
            {status.text}
          </Tag>
        );
      },
    },
    {
      title: '跟进人',
      dataIndex: 'followUpBy',
      search: false,
    },
    {
      title: '提交时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 160,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 120,
      render: (_, record) => [
        <a
          key="view"
          onClick={() => {
            setCurrentRow(record);
            setDrawerVisible(true);
          }}
        >
          查看详情
        </a>,
        <a
          key="follow"
          onClick={() => {
            setCurrentRow(record);
            setDrawerVisible(true);
          }}
        >
          跟进
        </a>,
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<Appraisal>
        headerTitle="旧车估价列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        request={async (params) => {
          const response = await getAppraisalList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.phone,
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

      <DrawerForm<AppraisalStatusRequest>
        key={currentRow?.id || 'new'}
        title="估价详情与跟进"
        width={600}
        open={drawerVisible}
        drawerProps={{
          destroyOnClose: true,
        }}
        onOpenChange={(visible) => {
          setDrawerVisible(visible);
          if (!visible) {
            setCurrentRow(undefined);
          }
        }}
        initialValues={
          currentRow
            ? {
                status: currentRow.status,
                followUpBy: currentRow.followUpBy || '',
              }
            : {}
        }
        onFinish={async (values) => {
          if (!currentRow) return false;
          try {
            await updateAppraisalStatus(currentRow.id, values);
            message.success('更新成功');
            setDrawerVisible(false);
            actionRef.current?.reload();
            return true;
          } catch (error) {
            message.error('更新失败');
            return false;
          }
        }}
      >
        <Descriptions column={1} bordered style={{ marginBottom: 24 }}>
          <Descriptions.Item label="估价ID">{currentRow?.id}</Descriptions.Item>
          <Descriptions.Item label="手机号">{currentRow?.phone}</Descriptions.Item>
          <Descriptions.Item label="旧车品牌">{currentRow?.oldBrand || '-'}</Descriptions.Item>
          <Descriptions.Item label="意向品牌">{currentRow?.intendedBrand || '-'}</Descriptions.Item>
          <Descriptions.Item label="购入年份">{currentRow?.purchaseYear || '-'}</Descriptions.Item>
          <Descriptions.Item label="所在地区">{currentRow?.region || '-'}</Descriptions.Item>
          <Descriptions.Item label="提交时间">{currentRow?.createTime}</Descriptions.Item>
        </Descriptions>

        <ProFormSelect
          name="status"
          label="跟进状态"
          rules={[{ required: true, message: '请选择状态' }]}
          options={[
            { label: '未跟进', value: 0 },
            { label: '已跟进', value: 1 },
            { label: '已完成', value: 2 },
          ]}
        />
        <ProFormText
          name="followUpBy"
          label="跟进人"
          placeholder="请输入跟进人姓名"
        />
      </DrawerForm>
    </PageContainer>
  );
};

export default AppraisalList;

