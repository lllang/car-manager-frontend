import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormDateTimeRangePicker,
  ProFormDigit,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Image } from 'antd';
import React, { useRef, useState } from 'react';
import { getImageUrl } from '@/utils/image';
import {
  getActivityList,
  createActivity,
  updateActivity,
  deleteActivity,
  updateActivityStatus,
  uploadFile,
} from '@/services/car/api';
import type { Activity, ActivityRequest } from '@/services/car/typings';

const ActivityList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<Activity | undefined>();

  const activityTypeEnum = {
    LIMITED_TIME: { text: '限时优惠', status: 'Success' },
    EVENT: { text: '活动中心', status: 'Processing' },
  };

  const columns: ProColumns<Activity>[] = React.useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '活动名称',
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: '活动图片',
      dataIndex: 'image',
      search: false,
      width: 100,
      render: (_, record) => {
        if (!record.image) return '-';
        return (
          <Image
            src={getImageUrl(record.image)}
            alt="活动图片"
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
      title: '活动类型',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: activityTypeEnum,
      render: (_, record) => {
        const type = activityTypeEnum[record.type as keyof typeof activityTypeEnum];
        return <Tag color={type?.status === 'Success' ? 'success' : 'processing'}>{type?.text}</Tag>;
      },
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
      title: '活动时间',
      dataIndex: 'startTime',
      search: false,
      render: (_, record) => {
        if (record.startTime && record.endTime) {
          return `${record.startTime} ~ ${record.endTime}`;
        }
        return '-';
      },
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
                const res = await updateActivityStatus(record.id, 1);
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
                const res = await updateActivityStatus(record.id, 0);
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
              await deleteActivity(record.id);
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
      <ProTable<Activity>
        headerTitle="活动列表"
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
            新建活动
          </Button>,
        ]}
        request={async (params) => {
          const response = await getActivityList({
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

      <ModalForm<ActivityRequest>
        key={currentRow?.id || 'new'}
        title={currentRow ? '编辑活动' : '新建活动'}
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
                name: currentRow.name,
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
                linkUrl: currentRow.linkUrl,
                content: currentRow.content,
                activityTime:
                  currentRow.startTime && currentRow.endTime
                    ? [currentRow.startTime, currentRow.endTime]
                    : undefined,
                sortOrder: currentRow.sortOrder,
              }
            : { sortOrder: 0 }
        }
        onFinish={async (values: any) => {
          try {
            // 处理图片字段
            let imageUrl = '';
            if (values.image && Array.isArray(values.image) && values.image.length > 0) {
              const file = values.image[0];
              if (file.originFileObj) {
                // 新上传的文件
                const uploadRes = await uploadFile(file.originFileObj, 'activities/');
                if (uploadRes.code === 200) {
                  imageUrl = uploadRes.data.fileUrl;
                }
              } else if (file.url) {
                // 已存在的文件
                imageUrl = file.url;
              }
            }

            const data: any = {
              name: values.name,
              type: values.type,
              image: imageUrl,
              linkUrl: values.linkUrl,
              content: values.content,
              sortOrder: values.sortOrder,
            };

            if (values.activityTime && Array.isArray(values.activityTime) && values.activityTime.length === 2) {
              data.startTime = values.activityTime[0];
              data.endTime = values.activityTime[1];
            }

            if (currentRow) {
              await updateActivity(currentRow.id, data);
              message.success('更新成功');
            } else {
              await createActivity(data);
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
          label="活动名称"
          rules={[{ required: true, message: '请输入活动名称' }]}
          placeholder="请输入活动名称"
        />
        <ProFormSelect
          name="type"
          label="活动类型"
          rules={[{ required: true, message: '请选择活动类型' }]}
          options={[
            { label: '限时优惠', value: 'LIMITED_TIME' },
            { label: '活动中心', value: 'EVENT' },
          ]}
        />
        <ProFormUploadButton
          name="image"
          label="活动图片"
          max={1}
          fieldProps={{
            name: 'file',
            listType: 'picture-card',
          }}
          extra="支持jpg、png格式，大小不超过2MB"
        />
        <ProFormText
          name="linkUrl"
          label="活动链接"
          placeholder="请输入活动链接URL"
        />
        <ProFormTextArea
          name="content"
          label="活动内容"
          placeholder="请输入活动内容描述"
        />
        <ProFormDateTimeRangePicker
          name="activityTime"
          label="活动时间"
          placeholder={['开始时间', '结束时间']}
        />
        <ProFormDigit
          name="sortOrder"
          label="排序权重"
          placeholder="数字越大越靠前"
          fieldProps={{ precision: 0 }}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default ActivityList;

