import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormRadio,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import {
  getAccountList,
  createAccount,
  updateAccount,
  deleteAccount,
  updateAccountStatus,
  resetAccountPassword,
} from '@/services/car/api';
import type { Admin, AdminAccountRequest } from '@/services/car/typings';

const PermissionManage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Admin | undefined>();

  const roleEnum = {
    1: { text: '超级管理员', status: 'Error' },
    2: { text: '普通管理员', status: 'Success' },
    3: { text: '业务员', status: 'Default' },
  };

  const columns: ProColumns<Admin>[] = React.useMemo(() => [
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
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 250,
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
        record.status === 1 ? (
          <a
            key="disable"
            onClick={async () => {
              try {
                if (record.id === 1) {
                  message.error('不能禁用超级管理员');
                  return;
                }
                await updateAccountStatus(record.id, 0);
                message.success('禁用成功');
                actionRef.current?.reload();
              } catch (error) {
                message.error('禁用失败');
              }
            }}
          >
            禁用
          </a>
        ) : (
          <a
            key="enable"
            onClick={async () => {
              try {
                await updateAccountStatus(record.id, 1);
                message.success('启用成功');
                actionRef.current?.reload();
              } catch (error) {
                message.error('启用失败');
              }
            }}
          >
            启用
          </a>
        ),
        <Popconfirm
          key="reset"
          title="确定要重置密码吗？"
          description="密码将重置为：123456"
          onConfirm={async () => {
            try {
              await resetAccountPassword(record.id);
              message.success('密码重置成功');
            } catch (error) {
              message.error('密码重置失败');
            }
          }}
        >
          <a>重置密码</a>
        </Popconfirm>,
        <Popconfirm
          key="delete"
          title="确定要删除吗？"
          onConfirm={async () => {
            try {
              if (record.id === 1) {
                message.error('不能删除超级管理员');
                return;
              }
              await deleteAccount(record.id);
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
      <ProTable<Admin>
        headerTitle="账号列表"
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
            新建账号
          </Button>,
        ]}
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

      <ModalForm<AdminAccountRequest>
        key={currentRow?.id || 'new'}
        title={currentRow ? '编辑账号' : '新建账号'}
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
                username: currentRow.username,
                realName: currentRow.realName,
                phone: currentRow.phone,
                roleId: currentRow.roleId,
                status: currentRow.status,
              }
            : { roleId: 3, status: 1 }
        }
        onFinish={async (values: any) => {
          try {
            if (currentRow) {
              await updateAccount(currentRow.id, values);
              message.success('更新成功');
            } else {
              if (!values.password) {
                message.error('密码不能为空');
                return false;
              }
              await createAccount(values);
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
          name="username"
          label="用户名"
          rules={[{ required: true, message: '请输入用户名' }]}
          placeholder="请输入用户名"
        />
        {!currentRow && (
          <ProFormText.Password
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
            placeholder="请输入密码"
          />
        )}
        {currentRow && (
          <ProFormText.Password
            name="password"
            label="密码"
            placeholder="留空表示不修改密码"
          />
        )}
        <ProFormText
          name="realName"
          label="真实姓名"
          rules={[{ required: true, message: '请输入真实姓名' }]}
          placeholder="请输入真实姓名"
        />
        <ProFormText
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
        />
        <ProFormSelect
          name="roleId"
          label="角色"
          rules={[{ required: true, message: '请选择角色' }]}
          options={[
            { label: '超级管理员', value: 1 },
            { label: '普通管理员', value: 2 },
            { label: '业务员', value: 3 },
          ]}
        />
        <ProFormRadio.Group
          name="status"
          label="状态"
          options={[
            { label: '正常', value: 1 },
            { label: '禁用', value: 0 },
          ]}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default PermissionManage;
