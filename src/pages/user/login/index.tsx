import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText } from '@ant-design/pro-components';
import { Helmet, history, useModel } from '@umijs/max';
import { Alert, App } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { Footer } from '@/components';
import { adminLogin } from '@/services/car/api';

const useStyles = createStyles(({ token }) => {
  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'auto',
      backgroundImage:
        "url('https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/V-_oS6r-i7wAAAAAAAAAAAAAFl94AQBr')",
      backgroundSize: '100% 100%',
    },
  };
});

const LoginMessage: React.FC<{
  content: string;
}> = ({ content }) => {
  return (
    <Alert
      style={{
        marginBottom: 24,
      }}
      message={content}
      type="error"
      showIcon
    />
  );
};

const Login: React.FC = () => {
  const [userLoginState, setUserLoginState] = useState<{ error?: string }>({});
  const { initialState, setInitialState } = useModel('@@initialState');
  const { styles } = useStyles();
  const { message } = App.useApp();

  const handleSubmit = async (values: { username: string; password: string }) => {
    try {
      // 调用真实的后端登录API
      const response = await adminLogin(values);
      
      if (response.code === 200) {
        message.success('登录成功！');
        
        // 存储登录信息到localStorage
        const loginInfo = response.data;
        localStorage.setItem('adminInfo', JSON.stringify(loginInfo));
        localStorage.setItem('permissions', JSON.stringify(loginInfo.permissions));
        
        // 更新全局状态
        flushSync(() => {
          setInitialState((s) => ({
            ...s,
            currentUser: {
              name: loginInfo.realName,
              avatar: '/logo.svg',
              userid: loginInfo.id.toString(),
              username: loginInfo.username,
            },
          }));
        });
        
        // 跳转到首页
        const urlParams = new URL(window.location.href).searchParams;
        history.push(urlParams.get('redirect') || '/');
        return;
      }
      
      // 登录失败
      setUserLoginState({ error: response.message || '登录失败' });
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '登录失败，请重试！';
      message.error(errorMessage);
      setUserLoginState({ error: errorMessage });
    }
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>登录 - 车险续保平台管理后台</title>
      </Helmet>
      <div
        style={{
          flex: '1',
          padding: '32px 0',
        }}
      >
        <LoginForm
          contentStyle={{
            minWidth: 280,
            maxWidth: '75vw',
          }}
          logo={<img alt="logo" src="/logo.svg" />}
          title="车险续保平台"
          subTitle="管理后台系统"
          initialValues={{
            username: 'admin',
            password: 'admin123',
          }}
          onFinish={async (values) => {
            await handleSubmit(values as { username: string; password: string });
          }}
        >
          {userLoginState.error && (
            <LoginMessage content={userLoginState.error} />
          )}
          
          <ProFormText
            name="username"
            fieldProps={{
              size: 'large',
              prefix: <UserOutlined />,
            }}
            placeholder="请输入用户名"
            rules={[
              {
                required: true,
                message: '请输入用户名!',
              },
            ]}
          />
          <ProFormText.Password
            name="password"
            fieldProps={{
              size: 'large',
              prefix: <LockOutlined />,
            }}
            placeholder="请输入密码"
            rules={[
              {
                required: true,
                message: '请输入密码！',
              },
            ]}
          />
        </LoginForm>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
