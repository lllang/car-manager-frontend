import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { message, Tag, Popconfirm } from 'antd';
import React, { useRef, useState, useCallback } from 'react';
import {
  getAppraisalList,
  updateAppraisalStatus,
  followAppraisal,
  updateAppraisalRemark,
} from '@/services/car/api';
import type { Appraisal } from '@/services/car/typings';

const AppraisalList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Appraisal | undefined>();

  const statusEnum = {
    PENDING: { text: '未跟进', status: 'Default' },
    FOLLOWING: { text: '已跟进', status: 'Processing' },
    COMPLETED: { text: '已完成', status: 'Success' },
  };

  const handleStatusUpdate = useCallback(async (record: Appraisal, newStatus: string) => {
    try {
      await updateAppraisalStatus(record.id, newStatus);
      message.success('状态更新成功');
      actionRef.current?.reload();
    } catch (error) {
      message.error('状态更新失败');
    }
  }, []);
  
  const handleFollow = useCallback(async (id: number) => {
    try {
      await followAppraisal(id);
      message.success('跟进成功');
      actionRef.current?.reload();
    } catch (error) {
      message.error('跟进失败');
    }
  }, []);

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
      dataIndex: 'intentionBrand',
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
        if (!status) return '-';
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
      dataIndex: 'followerName',
      search: false,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      search: false,
      ellipsis: true,
      width: 150,
      render: (_, record) => (
        <a
          onClick={() => {
            setCurrentRow(record);
            setRemarkModalVisible(true);
          }}
        >
          {record.remark || '添加备注'}
        </a>
      ),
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
      width: 150,
      render: (_, record) => {
        const actions = [];
        
        if (record.status === 'PENDING') {
          actions.push(
            <Popconfirm
              key="follow"
              title="确认开始跟进？"
              onConfirm={() => handleFollow(record.id)}
            >
              <a>跟进</a>
            </Popconfirm>
          );
        }
        
        if (record.status === 'FOLLOWING') {
          actions.push(
            <Popconfirm
              key="complete"
              title="确认完成跟进？"
              onConfirm={() => handleStatusUpdate(record, 'COMPLETED')}
            >
              <a>完成</a>
            </Popconfirm>
          );
        }
        
        return actions;
      },
    },
  ], [handleStatusUpdate, handleFollow]);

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

      <ModalForm
        title="编辑备注"
        width={500}
        open={remarkModalVisible}
        modalProps={{
          destroyOnClose: true,
        }}
        onOpenChange={setRemarkModalVisible}
        initialValues={{
          remark: currentRow?.remark || '',
        }}
        onFinish={async (values) => {
          if (!currentRow) return false;
          try {
            await updateAppraisalRemark(currentRow.id, values.remark);
            message.success('备注更新成功');
            setRemarkModalVisible(false);
            actionRef.current?.reload();
            return true;
          } catch (error) {
            message.error('备注更新失败');
            return false;
          }
        }}
      >
        <ProFormTextArea
          name="remark"
          label="备注内容"
          placeholder="请输入备注信息"
          fieldProps={{
            rows: 4,
            maxLength: 500,
            showCount: true,
          }}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default AppraisalList;

