import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  DrawerForm,
} from '@ant-design/pro-components';
import { Tag, Descriptions } from 'antd';
import React, { useRef, useState } from 'react';
import {
  getUserList,
} from '@/services/car/api';
import type { User } from '@/services/car/typings';

const UserManage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<User | undefined>();

  const genderEnum = {
    0: { text: '未知', status: 'Default' },
    1: { text: '男', status: 'Success' },
    2: { text: '女', status: 'Warning' },
  };

  const columns: ProColumns<User>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      ellipsis: true,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      copyable: true,
    },
    {
      title: '性别',
      dataIndex: 'gender',
      valueType: 'select',
      valueEnum: genderEnum,
      render: (_, record) => {
        if (record.gender === undefined || record.gender === null) return '-';
        const gender = genderEnum[record.gender as keyof typeof genderEnum];
        return <Tag>{gender?.text}</Tag>;
      },
    },
    {
      title: '年龄',
      dataIndex: 'age',
      search: false,
      width: 80,
      render: (_, record) => record.age || '-',
    },
    {
      title: '地址',
      dataIndex: 'address',
      search: false,
      ellipsis: true,
    },
    {
      title: '注册时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 160,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 100,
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
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<User>
        headerTitle="用户列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        request={async (params) => {
          const response = await getUserList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.nickname || params.phone,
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

      <DrawerForm
        title="用户详情"
        width={600}
        open={drawerVisible}
        onOpenChange={setDrawerVisible}
        submitter={false}
      >
        <Descriptions column={1} bordered>
          <Descriptions.Item label="用户ID">{currentRow?.id}</Descriptions.Item>
          <Descriptions.Item label="OpenID">{currentRow?.openid}</Descriptions.Item>
          <Descriptions.Item label="昵称">{currentRow?.nickname || '-'}</Descriptions.Item>
          <Descriptions.Item label="手机号">{currentRow?.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="性别">
            {currentRow?.gender 
              ? genderEnum[currentRow.gender as keyof typeof genderEnum]?.text 
              : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="年龄">{currentRow?.age || '-'}</Descriptions.Item>
          <Descriptions.Item label="地址">{currentRow?.address || '-'}</Descriptions.Item>
          <Descriptions.Item label="注册时间">{currentRow?.createTime}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{currentRow?.updateTime}</Descriptions.Item>
        </Descriptions>
      </DrawerForm>
    </PageContainer>
  );
};

export default UserManage;

