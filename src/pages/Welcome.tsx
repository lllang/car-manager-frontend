import { PageContainer } from '@ant-design/pro-components';
import { Card, Typography, Row, Col, Statistic } from 'antd';
import {
  UserOutlined,
  CarOutlined,
  GiftOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import React from 'react';

const { Title, Paragraph } = Typography;

const Welcome: React.FC = () => {
  return (
    <PageContainer>
      <Card>
        <Title level={2}>欢迎使用车险续保平台管理后台</Title>
        <Paragraph>
          这是一个基于 Ant Design Pro 开发的管理后台系统，用于管理车险续保平台的各类业务数据。
        </Paragraph>
        
        <Row gutter={16} style={{ marginTop: 32 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="品牌管理"
                value={0}
                prefix={<CarOutlined />}
                suffix="个品牌"
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="车辆管理"
                value={0}
                prefix={<CarOutlined />}
                suffix="辆车"
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="活动管理"
                value={0}
                prefix={<CalendarOutlined />}
                suffix="个活动"
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="权益管理"
                value={0}
                prefix={<GiftOutlined />}
                suffix="个权益"
              />
            </Card>
          </Col>
        </Row>

        <Card style={{ marginTop: 32 }} title="快速导航">
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/brand'}>
                <Card.Meta
                  avatar={<CarOutlined style={{ fontSize: 32 }} />}
                  title="品牌管理"
                  description="管理车辆品牌和经销商信息"
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/vehicle'}>
                <Card.Meta
                  avatar={<CarOutlined style={{ fontSize: 32 }} />}
                  title="车辆管理"
                  description="管理车辆信息和上下架"
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/appraisal'}>
                <Card.Meta
                  avatar={<UserOutlined style={{ fontSize: 32 }} />}
                  title="旧车估价"
                  description="查看和跟进旧车估价"
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/inquiry'}>
                <Card.Meta
                  avatar={<UserOutlined style={{ fontSize: 32 }} />}
                  title="新车询价"
                  description="处理新车询价请求"
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/activity'}>
                <Card.Meta
                  avatar={<CalendarOutlined style={{ fontSize: 32 }} />}
                  title="活动管理"
                  description="管理限时优惠和活动"
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card hoverable onClick={() => window.location.href = '/#/benefit'}>
                <Card.Meta
                  avatar={<GiftOutlined style={{ fontSize: 32 }} />}
                  title="权益管理"
                  description="管理用户权益和库存"
                />
              </Card>
            </Col>
          </Row>
        </Card>
      </Card>
    </PageContainer>
  );
};

export default Welcome;
