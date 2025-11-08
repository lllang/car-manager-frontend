import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
} from '@ant-design/pro-components';
import { Tag } from 'antd';
import React, { useRef } from 'react';
import {
  getAccountList,
} from '@/services/car/api';
import type { Admin } from '@/services/car/typings';

const PermissionManage: React.FC = () => {
  const actionRef = useRef<ActionType>();

  const roleEnum = {
    1: { text: '超级管理员', status: 'Error' },
    2: { text: '普通管理员', status: 'Success' },
    3: { text: '业务员', status: 'Default' },
  };

  const columns: ProColumns<Admin>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '用户名',
      dataIndex: 'username',
    },
    {
      title: '姓名',
      dataIndex: 'realName',
      search: false,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      copyable: true,
    },
    {
      title: '角色',
      dataIndex: 'roleId',
      valueType: 'select',
      valueEnum: roleEnum,
      render: (_, record) => {
        const role = roleEnum[record.roleId as keyof typeof roleEnum];
        const colorMap = { Error: 'red', Success: 'green', Default: 'default' };
        return (
          <Tag color={colorMap[role.status as keyof typeof colorMap]}>
            {role.text}
          </Tag>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: {
        0: { text: '禁用', status: 'Default' },
        1: { text: '正常', status: 'Success' },
      },
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'default'}>
          {record.status === 1 ? '正常' : '禁用'}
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
  ];

  return (
    <PageContainer>
      <ProTable<Admin>
        headerTitle="账号列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        request={async (params) => {
          const response = await getAccountList({
            page: params.current || 1,
            pageSize: params.pageSize || 10,
            keyword: params.username || params.phone,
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
    </PageContainer>
  );
};

export default PermissionManage;

