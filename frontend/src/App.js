import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { UploadOutlined, HomeOutlined, AppstoreOutlined } from '@ant-design/icons';
import './App.css';
import UploadPage from './pages/UploadPage';
import GalleryPage from './pages/GalleryPage';
import ScoreDetailPage from './pages/ScoreDetailPage';

const { Header, Content, Footer } = Layout;

function App() {
  return (
    <Router>
      <Layout className="layout">
        <Header>
          <div className="logo" />
          <Menu
            theme="dark"
            mode="horizontal"
            defaultSelectedKeys={['1']}
            items={[
              {
                key: '1',
                icon: <HomeOutlined />,
                label: <Link to="/">曲谱展示</Link>,
              },
              {
                key: '2',
                icon: <UploadOutlined />,
                label: <Link to="/upload">上传曲谱</Link>,
              },
            ]}
          />
        </Header>
        <Content style={{ padding: '0 50px' }}>
          <div className="site-layout-content">
            <Routes>
              <Route path="/" element={<GalleryPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/score/:id" element={<ScoreDetailPage />} />
            </Routes>
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          曲谱收集系统 ©2024 Created by Terrency
        </Footer>
      </Layout>
    </Router>
  );
}

export default App;