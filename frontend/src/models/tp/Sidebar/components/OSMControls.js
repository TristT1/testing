/**
 * OSM控制面板组件
 * 提供OpenStreetMap相关功能的用户界面
 */

import React, { useState } from 'react';
import './OSMControls.css';

const OSMControls = ({
  loading,
  error,
  showRoadNetwork,
  sampleLocations,
  onLoadRoadNetwork,
  onToggleRoadNetwork,
  onUseSampleLocations,
  onExtractIntersections,
  onClearRoadNetwork
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="osm-controls">
      <div 
        className="osm-controls-header"
        onClick={() => setExpanded(!expanded)}
      >
        <h4>🗺️ OpenStreetMap 道路网络</h4>
        <span className={`chevron ${expanded ? 'expanded' : ''}`}>▼</span>
      </div>

      {expanded && (
        <div className="osm-controls-content">
          
          {/* 道路网络加载 */}
          <div className="osm-section">
            <div className="osm-section-header">
              <h5>道路网络数据</h5>
            </div>
            
            <div className="osm-actions">
              <button
                onClick={onLoadRoadNetwork}
                disabled={loading}
                className="btn btn-primary btn-sm"
              >
                {loading ? '⏳ 加载中...' : '📥 加载道路网络'}
              </button>
              
              <button
                onClick={onClearRoadNetwork}
                className="btn btn-secondary btn-sm"
              >
                🗑️ 清空道路
              </button>
            </div>

            {error && (
              <div className="osm-error">
                ❌ 加载失败: {error}
              </div>
            )}
          </div>

          {/* 显示控制 */}
          <div className="osm-section">
            <div className="osm-toggle">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={showRoadNetwork}
                  onChange={(e) => onToggleRoadNetwork(e.target.checked)}
                />
                <span className="toggle-text">显示道路网络</span>
              </label>
            </div>
          </div>

          {/* 示例位置 */}
          <div className="osm-section">
            <div className="osm-section-header">
              <h5>智能位置生成</h5>
              <small>基于真实道路网络生成测试位置</small>
            </div>
            
            <div className="osm-actions">
              <button
                onClick={onUseSampleLocations}
                disabled={!sampleLocations || sampleLocations.length === 0}
                className="btn btn-success btn-sm"
                title={`生成 ${sampleLocations?.length || 0} 个示例位置点`}
              >
                📍 使用示例位置 ({sampleLocations?.length || 0})
              </button>
              
              <button
                onClick={onExtractIntersections}
                className="btn btn-info btn-sm"
                title="从道路交叉点提取位置"
              >
                🚦 提取交叉点
              </button>
            </div>
          </div>

          {/* 统计信息 */}
          {sampleLocations && sampleLocations.length > 0 && (
            <div className="osm-section">
              <div className="osm-stats">
                <div className="stat-item">
                  <span className="stat-label">示例位置:</span>
                  <span className="stat-value">{sampleLocations.length} 个</span>
                </div>
              </div>
            </div>
          )}

          {/* 使用说明 */}
          <div className="osm-section osm-help">
            <details>
              <summary>💡 使用说明</summary>
              <div className="osm-help-content">
                <ul>
                  <li><strong>加载道路网络</strong>: 从OpenStreetMap获取墨尔本地区的真实道路数据</li>
                  <li><strong>示例位置</strong>: 基于道路网络自动生成合理的测试位置点</li>
                  <li><strong>交叉点提取</strong>: 从道路交叉点生成位置，更贴近实际应用</li>
                  <li><strong>显示控制</strong>: 可以切换道路网络的显示/隐藏</li>
                </ul>
                <p className="osm-note">
                  💡 提示：使用真实道路数据可以让算法演示更加贴近实际应用场景
                </p>
              </div>
            </details>
          </div>
        </div>
      )}
    </div>
  );
};

export default OSMControls;
