import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { message, Tag, Modal, Button, Space, Popconfirm } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import React, { useRef, useState, useCallback } from 'react';
import {
  getInquiryList,
  updateInquiryStatus,
} from '@/services/car/api';
import type { Inquiry, Vehicle } from '@/services/car/typings';

const InquiryList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Inquiry | undefined>();
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle | undefined>();

  const statusEnum = {
    PENDING: { text: '未处理', status: 'Default' },
    CONTACTED: { text: '已联系', status: 'Processing' },
    COMPLETED: { text: '已完成', status: 'Success' },
  };

  const handleStatusUpdate = useCallback(async (record: Inquiry, newStatus: string) => {
    try {
      await updateInquiryStatus(record.id, { status: newStatus });
      message.success('状态更新成功');
      actionRef.current?.reload();
    } catch (error) {
      message.error('状态更新失败');
    }
  }, []);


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
        // 优先使用冗余字段
        const brandName = record.brandName || record.vehicleInfo?.brandName || '';
        const model = record.vehicleModel || record.vehicleInfo?.model || '';
        const text = `${brandName} ${model}`.trim() || '-';
        return (
          <Space>
            <span>{text}</span>
            {(record.vehicleImage || record.vehiclePrice) && (
              <Button
                type="link"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => {
                  // 使用冗余字段显示车辆信息
                  setCurrentVehicle({
                    brandName: record.brandName,
                    model: record.vehicleModel,
                    guidePrice: record.vehiclePrice,
                    mainImage: record.vehicleImage,
                  } as Vehicle);
                  setVehicleModalVisible(true);
                }}
              >
                查看
              </Button>
            )}
          </Space>
        );
      },
    },
    {
      title: '经销商',
      dataIndex: 'dealerName',
      search: false,
    },
    {
      title: '是否置换',
      dataIndex: 'needExchange',
      valueType: 'select',
      search: false,
      valueEnum: {
        1: { text: '是', status: 'Success' },
        0: { text: '否', status: 'Default' },
      },
      render: (_, record) => (
        <Tag color={record.needExchange === 1 ? 'success' : 'default'}>
          {record.needExchange === 1 ? '是' : '否'}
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
              key="contact"
              title="确认已联系客户？"
              onConfirm={() => handleStatusUpdate(record, 'CONTACTED')}
            >
              <a>联系</a>
            </Popconfirm>
          );
        }
        
        if (record.status === 'CONTACTED') {
          actions.push(
            <Popconfirm
              key="complete"
              title="确认完成处理？"
              onConfirm={() => handleStatusUpdate(record, 'COMPLETED')}
            >
              <a>完成</a>
            </Popconfirm>
          );
        }
        
        return actions;
      },
    },
  ], [handleStatusUpdate]);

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
            await updateInquiryStatus(currentRow.id, { 
              status: currentRow.status,
              remark: values.remark 
            });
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

      <Modal
        title="车辆详情"
        open={vehicleModalVisible}
        onCancel={() => setVehicleModalVisible(false)}
        footer={null}
        width={700}
      >
        {currentVehicle && (
          <div>
            <div style={{ marginBottom: 16 }}>
              {currentVehicle.mainImage && (
                <img 
                  src={currentVehicle.mainImage} 
                  alt={currentVehicle.model}
                  style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 8 }}
                />
              )}
            </div>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div><strong>品牌：</strong>{currentVehicle.brandName || '-'}</div>
              <div><strong>车型：</strong>{currentVehicle.model || '-'}</div>
              <div><strong>指导价：</strong>{currentVehicle.guidePrice || '-'}</div>
            </Space>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default InquiryList;

