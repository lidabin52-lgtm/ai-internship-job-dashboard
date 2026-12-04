// ===== 渲染岗位列表 =====
function renderJobs() {
  const container = document.getElementById('jobListContainer');
  const html = jobs.map(job => {
    const skillsHtml = job.skills.map(s => {
      const isMatch = job.matchSkills.some(m => s.includes(m) || m.includes(s));
      const isGap = job.gapSkills.some(g => s.includes(g) || g.includes(s));
      let cls = 'skill-chip';
      if (isMatch) cls += ' match';
      else if (isGap) cls += ' gap';
      return `<span class="${cls}">${s}</span>`;
    }).join('');

    const matchColor = job.match >= 70 ? '#10b981' : job.match >= 55 ? '#f59e0b' : '#ef4444';

    return `
    <div class="job-card priority-${job.priority}">
      <div class="job-header">
        <div class="job-title-area">
          <h3>${job.title}</h3>
          <div class="job-company">${job.company} · 发布于 ${job.pubDate}</div>
        </div>
        <div class="job-salary">${job.salary}</div>
      </div>
      <div class="job-meta">
        <span>📍 ${job.location}</span>
        <span>⏱ ${job.duration}</span>
        <span>📅 ${job.frequency}</span>
        <span style="color:var(--text-muted)">💡 ${job.note}</span>
      </div>
      <div class="job-skills">${skillsHtml}</div>
      <div class="job-footer">
        <div class="match-score">
          <span class="match-text" style="color:${matchColor}">匹配度 ${job.match}%</span>
          <div class="match-bar"><div class="match-fill" style="width:${job.match}%;background:${matchColor}"></div></div>
          <span style="font-size:12px;color:var(--text-muted)">${job.priorityText}</span>
        </div>
        <a href="${job.link}" target="_blank" class="job-link">查看岗位 →</a>
      </div>
    </div>`;
  }).join('');
  container.innerHTML = html;
}

// ===== 初始化图表 =====
function initCharts() {
  // 雷达图
  const radar = echarts.init(document.getElementById('radarChart'));
  radar.setOption({
    tooltip: {},
    legend: {
      data: ['现有能力', '岗位要求'],
      textStyle: { color: '#94a3b8', fontSize: 12 },
      bottom: 0
    },
    radar: {
      indicator: [
        { name: 'JavaScript', max: 100 },
        { name: 'Python', max: 100 },
        { name: '前端框架', max: 100 },
        { name: '后端开发', max: 100 },
        { name: 'AI/LLM', max: 100 },
        { name: '数据库', max: 100 },
        { name: '项目经验', max: 100 }
      ],
      axisName: { color: '#94a3b8', fontSize: 12 },
      splitLine: { lineStyle: { color: '#2a3550' } },
      splitArea: { areaStyle: { color: ['rgba(59,130,246,0.02)', 'rgba(59,130,246,0.05)'] } },
      axisLine: { lineStyle: { color: '#2a3550' } }
    },
    series: [{
      type: 'radar',
      data: [
        {
          value: [65, 55, 20, 15, 10, 25, 20],
          name: '现有能力',
          areaStyle: { color: 'rgba(59,130,246,0.3)' },
          lineStyle: { color: '#3b82f6' },
          itemStyle: { color: '#3b82f6' }
        },
        {
          value: [85, 80, 75, 70, 65, 60, 70],
          name: '岗位要求',
          areaStyle: { color: 'rgba(139,92,246,0.2)' },
          lineStyle: { color: '#8b5cf6' },
          itemStyle: { color: '#8b5cf6' }
        }
      ]
    }]
  });

  // 薪资柱状图
  const salary = echarts.init(document.getElementById('salaryChart'));
  const sortedJobs = [...jobs].sort((a, b) => b.salaryNum - a.salaryNum);
  salary.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: sortedJobs.map(j => j.company.length > 8 ? j.company.slice(0,8)+'..' : j.company),
      axisLabel: { color: '#94a3b8', fontSize: 10, rotate: 30 },
      axisLine: { lineStyle: { color: '#2a3550' } }
    },
    yAxis: {
      type: 'value',
      name: '元/月',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#2a3550' } }
    },
    series: [{
      type: 'bar',
      data: sortedJobs.map((j, i) => ({
        value: j.salaryNum,
        itemStyle: {
          color: j.match >= 70 ? '#10b981' : j.match >= 55 ? '#f59e0b' : '#ef4444',
          borderRadius: [4, 4, 0, 0]
        }
      })),
      barWidth: '50%'
    }]
  });

  // 匹配度饼图
  const match = echarts.init(document.getElementById('matchChart'));
  const highCount = jobs.filter(j => j.match >= 70).length;
  const midCount = jobs.filter(j => j.match >= 55 && j.match < 70).length;
  const lowCount = jobs.filter(j => j.match < 55).length;
  match.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { color: '#94a3b8' } },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#1a2236', borderWidth: 2 },
      label: { show: true, color: '#e8ecf4', fontSize: 13, formatter: '{b}\n{c}个' },
      data: [
        { value: highCount, name: '高匹配(≥70%)', itemStyle: { color: '#10b981' } },
        { value: midCount, name: '中匹配(55-69%)', itemStyle: { color: '#f59e0b' } },
        { value: lowCount, name: '低匹配(<55%)', itemStyle: { color: '#ef4444' } }
      ]
    }]
  });

  // 区域分布图
  const area = echarts.init(document.getElementById('areaChart'));
  const areaCount = {};
  jobs.forEach(j => {
    const a = j.location.includes('西湖') ? '西湖区' : j.location.includes('余杭') ? '余杭区' : j.location.includes('上城') ? '上城区' : '杭州其他';
    areaCount[a] = (areaCount[a] || 0) + 1;
  });
  area.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: Object.keys(areaCount),
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#2a3550' } }
    },
    yAxis: {
      type: 'value',
      name: '岗位数',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#2a3550' } }
    },
    series: [{
      type: 'bar',
      data: Object.values(areaCount).map((v, i) => ({
        value: v,
        itemStyle: {
          color: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981'][i % 4],
          borderRadius: [6, 6, 0, 0]
        }
      })),
      barWidth: '40%',
      label: { show: true, position: 'top', color: '#e8ecf4', fontSize: 14, fontWeight: 'bold' }
    }]
  });

  window.addEventListener('resize', () => {
    radar.resize();
    salary.resize();
    match.resize();
    area.resize();
  });
}

// 初始化
renderJobs();
initCharts();
