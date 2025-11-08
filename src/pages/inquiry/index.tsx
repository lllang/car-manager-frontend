import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  DrawerForm,
  ProFormSelect,
} from '@ant-design/pro-components';
import { message, Tag, Descriptions } from 'antd';
import React, { useRef, useState } from 'react';
import {
  getInquiryList,
  updateInquiryStatus,
} from '@/services/car/api';
import type { Inquiry, InquiryStatusRequest } from '@/services/car/typings';

const InquiryList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Inquiry | undefined>();

  const statusEnum = {
    0: { text: '未处理', status: 'Default' },
    1: { text: '已联系', status: 'Processing' },
    2: { text: '已完成', status: 'Success' },
  };

  const columns: ProColumns<Inquiry>[] = React.useMemo(() => [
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
      title: '品牌/车型',
      dataIndex: 'vehicleInfo',
      search: false,
      render: (_, record) => {
        if (record.vehicleInfo) {
          return `${record.vehicleInfo.brandName || ''} ${record.vehicleInfo.model || ''}`;
        }
        return '-';
      },
    },
    {
      title: '经销商',
      dataIndex: 'dealer',
      search: false,
    },
    {
      title: '是否置换',
      dataIndex: 'needTradeIn',
      valueType: 'select',
      valueEnum: {
        true: { text: '是', status: 'Success' },
        false: { text: '否', status: 'Default' },
      },
      render: (_, record) => (
        <Tag color={record.needTradeIn ? 'success' : 'default'}>
          {record.needTradeIn ? '是' : '否'}
        </Tag>
      ),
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
          key="handle"
          onClick={() => {
            setCurrentRow(record);
            setDrawerVisible(true);
          }}
        >
          处理
        </a>,
      ],
    },
  ], []);

  return (
    <PageContainer>
      <ProTable<Inquiry>
        headerTitle="新车询价列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        request={async (params) => {
          const response = await getInquiryList({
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

      <DrawerForm<InquiryStatusRequest>
        key={currentRow?.id || 'new'}
        title="询价详情与处理"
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
              }
            : {}
        }
        onFinish={async (values) => {
          if (!currentRow) return false;
          try {
            await updateInquiryStatus(currentRow.id, values);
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
          <Descriptions.Item label="询价ID">{currentRow?.id}</Descriptions.Item>
          <Descriptions.Item label="手机号">{currentRow?.phone}</Descriptions.Item>
          <Descriptions.Item label="品牌/车型">
            {currentRow?.vehicleInfo 
              ? `${currentRow.vehicleInfo.brandName || ''} ${currentRow.vehicleInfo.model || ''}` 
              : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="经销商">{currentRow?.dealer || '-'}</Descriptions.Item>
          <Descriptions.Item label="是否需要置换">
            {currentRow?.needTradeIn ? '是' : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="提交时间">{currentRow?.createTime}</Descriptions.Item>
        </Descriptions>

        <ProFormSelect
          name="status"
          label="处理状态"
          rules={[{ required: true, message: '请选择状态' }]}
          options={[
            { label: '未处理', value: 0 },
            { label: '已联系', value: 1 },
            { label: '已完成', value: 2 },
          ]}
        />
      </DrawerForm>
    </PageContainer>
  );
};

export default InquiryList;

