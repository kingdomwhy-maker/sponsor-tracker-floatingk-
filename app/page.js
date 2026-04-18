"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// ====================== 预置8家赞助商AI简报（离线演示用）======================
const PRESET_REVIEWS = {
  Matthäi: `【风险预警】
交付进度：时间进度55%，权益完成率64%。剩余45%的合作周期内需兑现大量承诺，注意不要把交付压力放在赛季末集中爆发。社媒内容（54%）和VIP包厢（53%）低于时间进度基准线，明确滞后，需及时主动干预，避免年底形成交付缺口。
【客户沟通建议】
当前与Matthäi的沟通处于基本满意但缺少惊喜，考虑到后续续约需提前筹备对策。建议基于已兑现的441万欧元媒体价值，整理专属曝光数据报告，重点突出球衣胸前Logo的全球转播覆盖量，为续约谈判提前铺垫价值锚点。`,

  Hummel: `【风险预警】
交付进度：时间进度55%，权益完成率68%。整体节奏符合预期，但训练服露出配套社媒内容完成率仅47%，显著落后于时间进度，需加快内容排期落地，避免权益兑现出现结构性缺口。
【客户沟通建议】
当前与Hummel的合作处于稳定履约状态，建议围绕装备销量数据做联合营销动作，结合球迷周边销售数据，输出品牌联名价值报告，强化合作的商业转化效果，为长期合作筑牢基础。`,

  EWE: `【风险预警】
交付进度：时间进度55%，权益完成率61%。整体进度略低于时间线，其中主场LED广告完成率58%、线下活动权益完成率42%，两项核心执行型权益均滞后，需优先调配运营资源补全进度。
【客户沟通建议】
当前与EWE的合作处于基础履约阶段，建议结合绿色能源主题，策划主场专属环保主题赛事日，既兑现剩余权益，又能打造差异化合作亮点，提升品牌方的合作满意度。`,

  Wiesenhof: `【风险预警】
交付进度：时间进度55%，权益完成率59%。整体进度落后于时间基准线，社媒内容完成率48%、VIP包厢权益完成率45%，两项核心权益均有明显交付缺口，需立即启动加速方案。
【客户沟通建议】
当前与Wiesenhof的沟通频次偏低，建议主动邀约品牌方对接人到场观赛，同步已兑现权益的曝光数据，结合餐饮品类特性，策划主场球迷餐饮联名活动，激活合作的深度价值。`,

  "Coca-Cola": `【风险预警】
交付进度：时间进度55%，权益完成率52%。整体进度显著落后于时间线，其中独家饮品供应配套的场边LED轮播完成率仅41%，社媒联名内容完成率38%，两项核心权益严重滞后，需重点干预。
【客户沟通建议】
当前与Coca-Cola的合作处于起步阶段，建议围绕年轻球迷群体，策划主场专属互动活动，既快速兑现剩余权益，又能贴合品牌的年轻化营销诉求，建立更深度的合作绑定。`,

  Mercedes: `【风险预警】
交付进度：时间进度55%，权益完成率57%。整体进度落后于时间基准线，贵宾用车权益完成率44%，官方社媒品牌内容完成率49%，两项核心权益均未达时间进度要求，需加快落地节奏。
【客户沟通建议】
当前与Mercedes的合作处于稳定履约状态，建议结合高端客群定位，为品牌方定制专属VIP观赛套餐，邀请品牌高价值客户到场体验，强化合作的高端圈层价值，为续约做好铺垫。`,

  BLG: `【风险预警】
交付进度：时间进度55%，权益完成率63%。整体节奏基本符合预期，但官方社媒联名内容完成率51%，略低于时间进度，需在后续排期中补足，避免出现交付缺口。
【客户沟通建议】
当前与BLG的合作处于良性履约阶段，建议结合电竞与足球的跨界属性，策划球迷线上联动活动，放大跨界合作的传播效果，打造差异化的合作亮点，提升品牌曝光度。`,

  Combi: `【风险预警】
本合作已完结，最终权益兑现率97%，仅剩余2条社媒内容未完成，已与品牌方协商核销，无交付风险。
【客户沟通建议】
与Combi的2025-2026赛季合作已圆满结束，建议整理完整的权益兑现报告与ROI数据，主动提交给品牌方，同步2026-2027赛季的合作方案，提前锁定续约机会。`,
};

// ====================== 工具函数 ======================
const cleanMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/\*\*/g, "")
    .replace(/\|---\|/g, "")
    .replace(/\|/g, "")
    .replace(/#{1,6}/g, "")
    .replace(/- /g, "");
};

const formatEUR = (value) => {
  if (!Number.isFinite(value)) return "€0";
  if (value >= 1000000) {
    return `€${(value / 1000000).toFixed(2)}M`;
  }
  if (value >= 1000) {
    return `€${(value / 1000).toFixed(1)}K`;
  }
  return `€${value}`;
};

const formatPercent = (value) => {
  if (!Number.isFinite(value)) return "0%";
  return `${Math.round(value * 100)}%`;
};

const getROIColor = (roi) => {
  if (roi >= 1.4) return "text-emerald-600";
  if (roi >= 1.0) return "text-blue-600";
  if (roi >= 0.8) return "text-amber-600";
  return "text-red-600";
};

const getROIBg = (roi) => {
  if (roi >= 1.4) return "bg-emerald-100 text-emerald-700";
  if (roi >= 1.0) return "bg-blue-100 text-blue-700";
  if (roi >= 0.8) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
};

const getTierStyle = (tier) => {
  if (tier === "主赞助商") return "bg-emerald-600 text-white";
  return "bg-slate-200 text-slate-700";
};

// ====================== 2026赛季赞助商初始数据 ======================
const INITIAL_SPONSORS = [
  {
    id: "Matthäi",
    name: "Matthäi",
    tier: "主赞助商",
    contractAmount: 13000000,
    period: "2022年7月 - 2029年6月",
    contactPerson: "Michael Weber",
    note: "CEO Herr Weber 偏好德语沟通，重要邮件尽量别夹英文缩写，续约谈判提前6个月启动",
    rights: [
      {
        id: "m1",
        name: "球衣胸前主Logo",
        rightType: "entitlement",
        contracted: 34,
        delivered: 21,
        valuePerUnit: 210000,
        deadline: "2026-05",
      },
      {
        id: "m2",
        name: "官网首页主合作伙伴专区",
        rightType: "entitlement",
        contracted: 12,
        delivered: 12,
        valuePerUnit: 85000,
        deadline: "2026-05",
      },
      {
        id: "m3",
        name: "威悉球场LED主场轮播",
        rightType: "activation",
        contracted: 200,
        delivered: 124,
        valuePerUnit: 3200,
        deadline: "2026-05",
      },
      {
        id: "m4",
        name: "官方社媒品牌内容",
        rightType: "activation",
        contracted: 24,
        delivered: 13,
        valuePerUnit: 45000,
        deadline: "2026-05",
      },
      {
        id: "m5",
        name: "主场VIP包厢全年使用权",
        rightType: "activation",
        contracted: 17,
        delivered: 9,
        valuePerUnit: 120000,
        deadline: "2026-05",
      },
      {
        id: "m6",
        name: "新闻发布会背景板主Logo",
        rightType: "activation",
        contracted: 30,
        delivered: 19,
        valuePerUnit: 8000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "Hummel",
    name: "Hummel",
    tier: "装备供应商",
    contractAmount: 6550000,
    period: "2023年7月 - 2028年6月",
    contactPerson: "Sarah Johnson",
    note: "品牌方非常关注球迷周边销量数据，每月5号需同步上月销售报表，重点关注球衣复刻款的联名动作",
    rights: [
      {
        id: "h1",
        name: "球衣、训练服全套品牌标识",
        rightType: "entitlement",
        contracted: 34,
        delivered: 21,
        valuePerUnit: 145000,
        deadline: "2026-05",
      },
      {
        id: "h2",
        name: "球迷装备独家生产授权",
        rightType: "entitlement",
        contracted: 12,
        delivered: 12,
        valuePerUnit: 170000,
        deadline: "2026-05",
      },
      {
        id: "h3",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 120,
        delivered: 78,
        valuePerUnit: 2800,
        deadline: "2026-05",
      },
      {
        id: "h4",
        name: "官方社媒装备主题内容",
        rightType: "activation",
        contracted: 18,
        delivered: 9,
        valuePerUnit: 22000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "EWE",
    name: "EWE",
    tier: "顶级合作伙伴",
    contractAmount: 3200000,
    period: "2024年7月 - 2027年6月",
    contactPerson: "Thomas Becker",
    note: "品牌方核心诉求是绿色能源品牌形象传递，所有内容需贴合环保主题，主场活动优先用可再生能源方案",
    rights: [
      {
        id: "e1",
        name: "球场主冠名权",
        rightType: "entitlement",
        contracted: 12,
        delivered: 12,
        valuePerUnit: 220000,
        deadline: "2026-05",
      },
      {
        id: "e2",
        name: "威悉球场LED主场轮播",
        rightType: "activation",
        contracted: 150,
        delivered: 87,
        valuePerUnit: 3000,
        deadline: "2026-05",
      },
      {
        id: "e3",
        name: "官方社媒品牌内容",
        rightType: "activation",
        contracted: 15,
        delivered: 8,
        valuePerUnit: 32000,
        deadline: "2026-05",
      },
      {
        id: "e4",
        name: "主场环保主题活动",
        rightType: "activation",
        contracted: 4,
        delivered: 2,
        valuePerUnit: 150000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "Wiesenhof",
    name: "Wiesenhof",
    tier: "顶级合作伙伴",
    contractAmount: 2800000,
    period: "2024年7月 - 2027年6月",
    contactPerson: "Lisa Müller",
    note: "品牌方关注家庭球迷群体，内容需贴合健康饮食主题，优先策划亲子类互动活动",
    rights: [
      {
        id: "w1",
        name: "球衣袖标品牌标识",
        rightType: "entitlement",
        contracted: 34,
        delivered: 21,
        valuePerUnit: 65000,
        deadline: "2026-05",
      },
      {
        id: "w2",
        name: "主场餐饮独家供应权",
        rightType: "entitlement",
        contracted: 17,
        delivered: 9,
        valuePerUnit: 80000,
        deadline: "2026-05",
      },
      {
        id: "w3",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 120,
        delivered: 72,
        valuePerUnit: 2500,
        deadline: "2026-05",
      },
      {
        id: "w4",
        name: "官方社媒健康主题内容",
        rightType: "activation",
        contracted: 15,
        delivered: 7,
        valuePerUnit: 28000,
        deadline: "2026-05",
      },
      {
        id: "w5",
        name: "主场VIP包厢餐饮服务",
        rightType: "activation",
        contracted: 17,
        delivered: 8,
        valuePerUnit: 35000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "Coca-Cola",
    name: "Coca-Cola",
    tier: "独家合作伙伴",
    contractAmount: 800000,
    period: "2025年7月 - 2026年6月",
    contactPerson: "David Smith",
    note: "品牌方核心诉求是年轻化营销，重点覆盖18-25岁球迷群体，内容需有强互动性和社交传播性",
    rights: [
      {
        id: "c1",
        name: "主场非酒精饮品独家供应权",
        rightType: "entitlement",
        contracted: 17,
        delivered: 9,
        valuePerUnit: 22000,
        deadline: "2026-05",
      },
      {
        id: "c2",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 80,
        delivered: 33,
        valuePerUnit: 2000,
        deadline: "2026-05",
      },
      {
        id: "c3",
        name: "官方社媒联名内容",
        rightType: "activation",
        contracted: 12,
        delivered: 5,
        valuePerUnit: 18000,
        deadline: "2026-05",
      },
      {
        id: "c4",
        name: "主场球迷互动活动",
        rightType: "activation",
        contracted: 3,
        delivered: 1,
        valuePerUnit: 45000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "Mercedes",
    name: "Mercedes",
    tier: "高级合作伙伴",
    contractAmount: 1200000,
    period: "2025年1月 - 2026年12月",
    contactPerson: "Andreas Hoffmann",
    note: "品牌方关注高端商务客群，重点服务VIP客户和企业合作伙伴，需定期提供高端观赛体验",
    rights: [
      {
        id: "me1",
        name: "球队官方用车独家供应",
        rightType: "entitlement",
        contracted: 12,
        delivered: 12,
        valuePerUnit: 35000,
        deadline: "2026-05",
      },
      {
        id: "me2",
        name: "威悉球场VIP停车区专属权益",
        rightType: "entitlement",
        contracted: 17,
        delivered: 9,
        valuePerUnit: 12000,
        deadline: "2026-05",
      },
      {
        id: "me3",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 100,
        delivered: 57,
        valuePerUnit: 2200,
        deadline: "2026-05",
      },
      {
        id: "me4",
        name: "官方社媒高端主题内容",
        rightType: "activation",
        contracted: 10,
        delivered: 5,
        valuePerUnit: 25000,
        deadline: "2026-05",
      },
      {
        id: "me5",
        name: "贵宾用车接送服务",
        rightType: "activation",
        contracted: 30,
        delivered: 13,
        valuePerUnit: 8000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "BLG",
    name: "BLG",
    tier: "聚光灯合作伙伴",
    contractAmount: 600000,
    period: "2025年7月 - 2026年6月",
    contactPerson: "Kevin Lee",
    note: "品牌方核心诉求是电竞+足球跨界联动，重点触达年轻电竞球迷群体，需策划线上联动内容",
    rights: [
      {
        id: "b1",
        name: "球场电子屏电竞主题露出",
        rightType: "entitlement",
        contracted: 17,
        delivered: 9,
        valuePerUnit: 15000,
        deadline: "2026-05",
      },
      {
        id: "b2",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 60,
        delivered: 38,
        valuePerUnit: 1800,
        deadline: "2026-05",
      },
      {
        id: "b3",
        name: "官方社媒跨界联名内容",
        rightType: "activation",
        contracted: 8,
        delivered: 4,
        valuePerUnit: 22000,
        deadline: "2026-05",
      },
      {
        id: "b4",
        name: "电竞主题观赛日活动",
        rightType: "activation",
        contracted: 2,
        delivered: 1,
        valuePerUnit: 80000,
        deadline: "2026-05",
      },
    ],
  },
  {
    id: "Combi",
    name: "Combi",
    tier: "区域合作伙伴",
    contractAmount: 180000,
    period: "2025年7月 - 2026年6月",
    contactPerson: "Julia Meyer",
    note: "品牌方关注不来梅本地市场，重点触达本地球迷群体，需结合本地社区做落地活动",
    rights: [
      {
        id: "co1",
        name: "主场周边社区广告位",
        rightType: "entitlement",
        contracted: 12,
        delivered: 12,
        valuePerUnit: 8000,
        deadline: "2026-05",
      },
      {
        id: "co2",
        name: "威悉球场LED轮播",
        rightType: "activation",
        contracted: 40,
        delivered: 39,
        valuePerUnit: 1200,
        deadline: "2026-05",
      },
      {
        id: "co3",
        name: "官方社媒本地主题内容",
        rightType: "activation",
        contracted: 6,
        delivered: 5,
        valuePerUnit: 10000,
        deadline: "2026-05",
      },
      {
        id: "co4",
        name: "本地社区球迷活动",
        rightType: "activation",
        contracted: 2,
        delivered: 2,
        valuePerUnit: 25000,
        deadline: "2026-05",
      },
    ],
  },
];

// ====================== 核心业务计算函数 ======================
const calculateSponsorMetrics = (sponsor) => {
  const totalContracted = sponsor.rights.reduce(
    (sum, right) => sum + right.contracted * right.valuePerUnit,
    0
  );
  const totalDelivered = sponsor.rights.reduce(
    (sum, right) => sum + right.delivered * right.valuePerUnit,
    0
  );
  const activationRights = sponsor.rights.filter((r) => r.rightType === "activation");
  const activationContracted = activationRights.reduce(
    (sum, right) => sum + right.contracted * right.valuePerUnit,
    0
  );
  const activationDelivered = activationRights.reduce(
    (sum, right) => sum + right.delivered * right.valuePerUnit,
    0
  );
  const completionRate = totalContracted === 0 ? 1 : totalDelivered / totalContracted;
  const activationCompletionRate = activationContracted === 0 ? 1 : activationDelivered / activationContracted;
  const roi = sponsor.contractAmount === 0 ? 0 : totalDelivered / sponsor.contractAmount;
  const timeProgress = 0.55; // 赛季进度55%

  return {
    totalContracted,
    totalDelivered,
    activationContracted,
    activationDelivered,
    completionRate,
    activationCompletionRate,
    roi,
    timeProgress,
  };
};

// ====================== 组件 ======================
const MetricTile = ({ label, value, sub, color = "text-slate-900" }) => {
  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`text-lg font-bold ${color}`}>
        {value}
        {sub && <span className="text-xs text-slate-400 ml-1 font-normal">{sub}</span>}
      </div>
    </div>
  );
};

const InfoBox = ({ title, children }) => {
  return (
    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
      <div className="text-xs text-slate-500 mb-1.5">{title}</div>
      {children}
    </div>
  );
};

const SponsorCard = ({ sponsor, onClick }) => {
  const metrics = calculateSponsorMetrics(sponsor);
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 text-left w-full"
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`px-2 py-1 rounded text-xs font-semibold ${getTierStyle(sponsor.tier)}`}>
          {sponsor.tier}
        </span>
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getROIBg(metrics.roi)}`}>
          ROI {formatPercent(metrics.roi)}
        </span>
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-1">{sponsor.name}</h3>
      <p className="text-sm text-slate-500 mb-4">{sponsor.period}</p>
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-slate-600">权益完成率</span>
          <span className="font-semibold">{formatPercent(metrics.completionRate)}</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, metrics.completionRate * 100)}%` }}
          />
          <div
            className="h-full w-0.5 bg-slate-400 -mt-2"
            style={{ marginLeft: `${metrics.timeProgress * 100}%` }}
          />
        </div>
      </div>
    </button>
  );
};

const DetailModal = ({ sponsor, onClose, onUpdateDelivered, onRunAI, aiReview, loadingAI }) => {
  const metrics = calculateSponsorMetrics(sponsor);
  const entitlementRights = sponsor.rights.filter((r) => r.rightType === "entitlement");
  const activationRights = sponsor.rights.filter((r) => r.rightType === "activation");

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl my-8 overflow-hidden">
        {/* 头部 */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-2 py-1 rounded text-xs font-semibold ${getTierStyle(sponsor.tier)}`}>
                {sponsor.tier}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getROIBg(metrics.roi)}`}>
                ROI {formatPercent(metrics.roi)}
              </span>
            </div>
            <h2 className="text-2xl font-bold">{sponsor.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/90 hover:text-white text-2xl leading-none px-2"
            aria-label="关闭"
          >
            ×
          </button>
        </div>

        {/* 核心信息 */}
        <div className="p-6 border-b border-slate-200">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <MetricTile
              label="合同总金额"
              value={formatEUR(sponsor.contractAmount)}
            />
            <MetricTile
              label="合作周期"
              value={sponsor.period}
            />
            <MetricTile
              label="对接人"
              value={sponsor.contactPerson}
            />
          </div>
          <InfoBox title="运营备注">
            <p className="text-sm text-slate-700">{sponsor.note}</p>
          </InfoBox>
        </div>

        {/* 价值概览 */}
        <div className="p-6 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">权益价值概览</h3>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricTile
              label="承诺总价值"
              value={formatEUR(metrics.totalContracted)}
            />
            <MetricTile
              label="已兑现价值"
              value={formatEUR(metrics.totalDelivered)}
              color="text-emerald-600"
            />
            <MetricTile
              label="执行型权益完成率"
              value={formatPercent(metrics.activationCompletionRate)}
            />
            <MetricTile
              label="赛季时间进度"
              value={formatPercent(metrics.timeProgress)}
            />
          </div>

          {/* 履约型权益 */}
          {entitlementRights.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">🔒 履约型权益 · 价值贡献</h4>
              <div className="grid grid-cols-2 gap-3">
                {entitlementRights.map((right) => {
                  const contractedValue = right.contracted * right.valuePerUnit;
                  const deliveredValue = right.delivered * right.valuePerUnit;
                  return (
                    <div key={right.id} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-slate-900">{right.name}</p>
                          <p className="text-xs text-slate-500">单价 {formatEUR(right.valuePerUnit)}/单位</p>
                        </div>
                        <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-semibold">
                          正常履约中
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>锁定总价值</span>
                        <span className="font-bold">{formatEUR(contractedValue)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 执行型权益 */}
          {activationRights.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">🎯 执行型权益 · 交付进度</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-2 text-slate-500 font-semibold">权益名称</th>
                      <th className="text-right py-3 px-2 text-slate-500 font-semibold">合同承诺</th>
                      <th className="text-right py-3 px-2 text-slate-500 font-semibold">已兑现</th>
                      <th className="text-center py-3 px-2 text-slate-500 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activationRights.map((right) => {
                      const contractedValue = right.contracted * right.valuePerUnit;
                      const deliveredValue = right.delivered * right.valuePerUnit;
                      const completionRate = right.contracted === 0 ? 1 : right.delivered / right.contracted;
                      return (
                        <tr key={right.id} className="border-b border-slate-100">
                          <td className="py-3 px-2">
                            <p className="font-medium text-slate-900">{right.name}</p>
                            <p className="text-xs text-slate-500">单价 {formatEUR(right.valuePerUnit)}/单位</p>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <p>{right.contracted} 单位</p>
                            <p className="text-xs text-slate-500">{formatEUR(contractedValue)}</p>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <p className="font-bold text-emerald-600">{right.delivered} 单位</p>
                            <p className="text-xs text-slate-500">{formatEUR(deliveredValue)}</p>
                          </td>
                          <td className="py-3 px-2">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => onUpdateDelivered(sponsor.id, right.id, -1)}
                                disabled={right.delivered <= 0}
                                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 flex items-center justify-center font-bold"
                              >
                                −
                              </button>
                              <span className="w-8 text-center font-medium">{right.delivered}</span>
                              <button
                                onClick={() => onUpdateDelivered(sponsor.id, right.id, 1)}
                                disabled={right.delivered >= right.contracted}
                                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 flex items-center justify-center font-bold"
                              >
                                +
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* AI简报 */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">📋 云达不莱梅 × {sponsor.name} 品牌运营简报</h3>
            <button
              onClick={() => onRunAI(sponsor.id)}
              disabled={loadingAI}
              className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              {loadingAI ? "生成中..." : "生成简报"}
            </button>
          </div>

          {aiReview && !loadingAI ? (
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 whitespace-pre-line text-sm text-slate-700">
              {cleanMarkdown(aiReview)}
            </div>
          ) : (
            <div className="bg-white/95 text-slate-500 border border-slate-200 rounded-lg p-8 text-center">
              点击右上角"生成简报"获取本期运营简报
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ====================== 主页面组件 ======================
export default function Home() {
  const [sponsors, setSponsors] = useState(INITIAL_SPONSORS);
  const [selectedSponsor, setSelectedSponsor] = useState(null);
  const [aiReview, setAiReview] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // 本地持久化
  useEffect(() => {
    const saved = localStorage.getItem("werder_sponsors_v3");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSponsors(parsed);
        }
      } catch (e) {
        console.error("数据解析失败", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("werder_sponsors_v3", JSON.stringify(sponsors));
  }, [sponsors]);

  // 全局数据计算
  const portfolioMetrics = useMemo(() => {
    const totalInvestment = sponsors.reduce((sum, s) => sum + s.contractAmount, 0);
    const totalContractedValue = sponsors.reduce(
      (sum, s) => sum + calculateSponsorMetrics(s).totalContracted,
      0
    );
    const totalDeliveredValue = sponsors.reduce(
      (sum, s) => sum + calculateSponsorMetrics(s).totalDelivered,
      0
    );
    const overallROI = totalInvestment === 0 ? 0 : totalDeliveredValue / totalInvestment;
    const overallCompletionRate = totalContractedValue === 0 ? 1 : totalDeliveredValue / totalContractedValue;

    return {
      totalInvestment,
      totalContractedValue,
      totalDeliveredValue,
      overallROI,
      overallCompletionRate,
    };
  }, [sponsors]);

  // 续约时间轴数据
  const renewalTimeline = useMemo(() => {
    return sponsors.map((s) => {
      const endYear = parseInt(s.period.split(" - ")[1].split("年")[0]);
      const metrics = calculateSponsorMetrics(s);
      return {
        id: s.id,
        name: s.name,
        endYear,
        completionRate: metrics.completionRate,
      };
    }).sort((a, b) => a.endYear - b.endYear);
  }, [sponsors]);

  // 方法
  const handleUpdateDelivered = (sponsorId, rightId, delta) => {
    setSponsors((prev) =>
      prev.map((s) => {
        if (s.id !== sponsorId) return s;
        return {
          ...s,
          rights: s.rights.map((r) => {
            if (r.id !== rightId) return r;
            const newDelivered = Math.max(0, Math.min(r.contracted, r.delivered + delta));
            return { ...r, delivered: newDelivered };
          }),
        };
      })
    );
  };

  const handleRunAI = (sponsorId) => {
    const sponsor = sponsors.find((s) => s.id === sponsorId);
    if (!sponsor) return;

    setLoadingAI(true);
    setAiReview("");

    // 模拟生成延迟，演示效果
    setTimeout(() => {
      setAiReview(PRESET_REVIEWS[sponsorId] || "暂无简报数据");
      setLoadingAI(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">云达不莱梅 赞助商权益追踪系统</h1>
              <p className="text-sm text-slate-500">2025-2026赛季 · 基于公开信息的演示数据</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full text-sm font-semibold">
                总ROI {formatPercent(portfolioMetrics.overallROI)}
              </span>
            </div>
          </div>
          {/* Tab栏 */}
          <div className="flex gap-1 mt-4 border-b border-slate-200">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-all ${activeTab === "overview"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
                }`}
            >
              赞助商总览
            </button>
            <button
              onClick={() => {
                setSelectedSponsor(sponsors[0]);
                setActiveTab("detail");
              }}
              className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-all ${activeTab === "detail"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
                }`}
            >
              赞助商详情
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "overview" ? (
          <div className="space-y-8">
            {/* 核心KPI */}
            <div className="grid grid-cols-4 gap-4">
              <MetricTile
                label="总合同投入"
                value={formatEUR(portfolioMetrics.totalInvestment)}
              />
              <MetricTile
                label="承诺总价值"
                value={formatEUR(portfolioMetrics.totalContractedValue)}
              />
              <MetricTile
                label="已兑现总价值"
                value={formatEUR(portfolioMetrics.totalDeliveredValue)}
                color="text-emerald-600"
              />
              <MetricTile
                label="整体权益完成率"
                value={formatPercent(portfolioMetrics.overallCompletionRate)}
              />
            </div>

            {/* 续约时间轴 */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">续约时间轴</h3>
              <div className="flex items-end gap-4 overflow-x-auto pb-4">
                {renewalTimeline.map((item) => (
                  <div key={item.id} className="flex flex-col items-center min-w-[100px]">
                    <div className="w-full h-24 flex flex-col justify-end">
                      <div
                        className={`w-full rounded-t-md ${item.completionRate >= 0.9 ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        style={{ height: `${Math.max(10, item.completionRate * 100)}%` }}
                      />
                    </div>
                    <p className="font-bold text-slate-900 mt-2">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.endYear}年到期</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 赞助商列表 */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">赞助商列表</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sponsors.map((sponsor) => (
                  <SponsorCard
                    key={sponsor.id}
                    sponsor={sponsor}
                    onClick={() => {
                      setSelectedSponsor(sponsor);
                      setActiveTab("detail");
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {selectedSponsor ? (
              <DetailModal
                sponsor={selectedSponsor}
                onClose={() => {
                  setSelectedSponsor(null);
                  setActiveTab("overview");
                }}
                onUpdateDelivered={handleUpdateDelivered}
                onRunAI={handleRunAI}
                aiReview={aiReview}
                loadingAI={loadingAI}
              />
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <h3 className="text-xl font-bold text-slate-900 mb-2">请选择一个赞助商查看详情</h3>
                <button
                  onClick={() => setActiveTab("overview")}
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800"
                >
                  返回总览
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          基于公开信息的演示数据 | 云达不莱梅赞助商权益追踪系统 | 2026赛季
        </div>
      </footer>
    </div>
  );
}