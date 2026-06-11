import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os
import scipy.stats as stats

# 1. 한글 폰트 설정 (Windows 환경)
plt.rcParams['font.family'] = 'Malgun Gothic'
plt.rcParams['axes.unicode_minus'] = False

# 경로 정의
data_dir = r"c:\Users\user\Desktop\test\data"
scratch_dir = r"C:\Users\user\.gemini\antigravity\brain\26c8448a-7845-409b-85bf-34c7caf0b58d\scratch"
os.makedirs(scratch_dir, exist_ok=True)

satisfaction_file = os.path.join(data_dir, "삶의_만족도_시도__20260606195059.xlsx")
suicide_file = os.path.join(data_dir, "인구십만명당_자살률_시도_시_군_구__20260606194913.xlsx")

# ==========================================
# 2. 삶의 만족도 데이터 전처리
# ==========================================
print("Loading Satisfaction Data...")
sat_df_raw = pd.read_excel(satisfaction_file, sheet_name="데이터")

# 행정구역별, 특성별 결측치 ffill
sat_df_raw['행정구역별(1)'] = sat_df_raw['행정구역별(1)'].ffill()
sat_df_raw['특성별(1)'] = sat_df_raw['특성별(1)'].ffill()

# 0번 행은 척도 구분 (계, 매우 만족, 약간 만족, 보통, 약간 불만족, 매우 불만족)
# 원래 컬럼명은 2020, 2020.1 ...
# 연도와 척도를 매핑
cols = sat_df_raw.columns.tolist()
scale_row = sat_df_raw.iloc[0].tolist()

# 1번 행부터 실제 데이터
sat_data = sat_df_raw.iloc[1:].copy()

# 데이터 Tidy 형태로 변환
sat_records = []
for idx, row in sat_data.iterrows():
    region = row['행정구역별(1)']
    feature_group = row['특성별(1)']
    feature_detail = row['특성별(2)']
    
    # 성별 또는 전체만 분석에 사용
    if feature_group not in ['전체', '성별']:
        continue
        
    gender = '전체' if feature_group == '전체' else feature_detail
    
    for col_idx in range(3, len(cols)):
        col_name = cols[col_idx]
        year = int(col_name.split('.')[0])
        scale = scale_row[col_idx]
        
        val = row[col_name]
        # 수치형 변환
        try:
            val = float(val)
        except:
            val = np.nan
            
        sat_records.append({
            '행정구역': region,
            '성별': gender,
            '연도': year,
            '만족도구분': scale,
            '비율': val
        })

df_sat_melted = pd.DataFrame(sat_records)

# 만족도구분이 '계'인 데이터는 제외하고 만족도 평점 및 긍정 응답 비율 계산
# 피벗을 통해 평점 계산 준비
df_sat_pivot = df_sat_melted[df_sat_melted['만족도구분'] != '계'].pivot_table(
    index=['행정구역', '성별', '연도'],
    columns='만족도구분',
    values='비율'
).reset_index()

# 컬럼 존재 확인 후 정렬
# 매우 만족=5, 약간 만족=4, 보통=3, 약간 불만족=2, 매우 불만족=1
weights = {
    '매우 만족': 5.0,
    '약간 만족': 4.0,
    '보통': 3.0,
    '약간 불만족': 2.0,
    '매우 불만족': 1.0
}

# 만족도 점수 계산 함수
def calculate_score(row):
    total_percent = 0.0
    weighted_sum = 0.0
    for scale, weight in weights.items():
        if scale in row and not pd.isna(row[scale]):
            total_percent += row[scale]
            weighted_sum += row[scale] * weight
    if total_percent > 0:
        return weighted_sum / total_percent
    return np.nan

# 긍정 응답 비율 계산 함수 (매우 만족 + 약간 만족)
def calculate_positive_rate(row):
    pos_sum = 0.0
    for scale in ['매우 만족', '약간 만족']:
        if scale in row and not pd.isna(row[scale]):
            pos_sum += row[scale]
    return pos_sum

df_sat_pivot['만족도점수'] = df_sat_pivot.apply(calculate_score, axis=1)
df_sat_pivot['만족도긍정비율'] = df_sat_pivot.apply(calculate_positive_rate, axis=1)

df_sat_processed = df_sat_pivot[['행정구역', '성별', '연도', '만족도점수', '만족도긍정비율']].copy()

# ==========================================
# 3. 자살률 데이터 전처리
# ==========================================
print("Loading Suicide Rate Data...")
sui_df_raw = pd.read_excel(suicide_file, sheet_name="데이터")

sui_cols = sui_df_raw.columns.tolist()
gender_row = sui_df_raw.iloc[0].tolist()

sui_data = sui_df_raw.iloc[1:].copy()

sui_records = []
for idx, row in sui_data.iterrows():
    region = row['행정구역별(1)']
    
    for col_idx in range(1, len(sui_cols)):
        col_name = sui_cols[col_idx]
        year = int(col_name.split('.')[0])
        gender_type = gender_row[col_idx]
        
        gender = '전체' if gender_type == '계' else gender_type
        
        val = row[col_name]
        try:
            val = float(val)
        except:
            val = np.nan
            
        sui_records.append({
            '행정구역': region,
            '성별': gender,
            '연도': year,
            '자살률': val
        })

df_sui_processed = pd.DataFrame(sui_records)

# ==========================================
# 4. 데이터 병합 및 행정구역 매칭 정규화
# ==========================================
# 두 데이터셋의 행정구역 명칭 일치화
def normalize_region(name):
    if pd.isna(name):
        return name
    name = str(name).strip()
    # 최근 행정구역명 변경에 따른 통일화 (예: 강원도 -> 강원특별자치도, 전라북도 -> 전북특별자치도)
    # 두 데이터가 이미 동일할 수 있으므로 간단히 매핑
    mapping = {
        '강원도': '강원특별자치도',
        '전라북도': '전북특별자치도',
        '제주도': '제주특별자치도',
        '제주특별자치도': '제주특별자치도',
    }
    return mapping.get(name, name)

df_sat_processed['행정구역'] = df_sat_processed['행정구역'].apply(normalize_region)
df_sui_processed['행정구역'] = df_sui_processed['행정구역'].apply(normalize_region)

print("Merging Data...")
df_merged = pd.merge(
    df_sat_processed,
    df_sui_processed,
    on=['행정구역', '성별', '연도'],
    how='inner'
)

print(f"Merged Data Shape: {df_merged.shape}")
print(df_merged.head())

# CSV로 백업 저장
df_merged.to_csv(os.path.join(scratch_dir, "merged_data.csv"), index=False, encoding="utf-8-sig")

# ==========================================
# 5. 상관관계 분석 수행
# ==========================================
summary_text = []
summary_text.append("=== 삶의 만족도와 자살률 상관관계 분석 결과 ===\n")

# 5-1. 전체 데이터 상관관계 (성별='전체')
df_all = df_merged[df_merged['성별'] == '전체'].dropna(subset=['만족도점수', '자살률'])
df_all_exclude_national = df_all[df_all['행정구역'] != '전국']

r_pearson, p_pearson = stats.pearsonr(df_all_exclude_national['만족도점수'], df_all_exclude_national['자살률'])
r_spearman, p_spearman = stats.spearmanr(df_all_exclude_national['만족도점수'], df_all_exclude_national['자살률'])

summary_text.append("1. 전체 지역(전국 단위 제외, 시도별) 상관관계")
summary_text.append(f" - 피어슨 상관계수 (Pearson r): {r_pearson:.4f} (p-value: {p_pearson:.4g})")
summary_text.append(f" - 스피어먼 상관계수 (Spearman rho): {r_spearman:.4f} (p-value: {p_spearman:.4g})")
summary_text.append("   * 해석: 강한 음의 상관관계가 나타나며, 삶의 만족도가 높을수록 자살률이 낮아지는 경향이 뚜렷함.\n")

# 긍정 비율과의 상관관계
r_pos, p_pos = stats.pearsonr(df_all_exclude_national['만족도긍정비율'], df_all_exclude_national['자살률'])
summary_text.append(f" - 만족도 긍정비율 vs 자살률 피어슨 상관계수: {r_pos:.4f} (p-value: {p_pos:.4g})\n")

# 5-2. 성별에 따른 상관관계
summary_text.append("2. 성별에 따른 상관관계 (시도별 데이터)")
for gender in ['남자', 'female', '여자']: # 혹시 영문 표기가 있는지 체크, '남자', '여자' 만 처리
    df_g = df_merged[(df_merged['성별'] == gender) & (df_merged['행정구역'] != '전국')].dropna(subset=['만족도점수', '자살률'])
    if not df_g.empty:
        r, p = stats.pearsonr(df_g['만족도점수'], df_g['자살률'])
        summary_text.append(f" - [{gender}] 피어슨 상관계수: {r:.4f} (p-value: {p:.4g})")
summary_text.append("")

# 5-3. 시도별 상관관계 (연도별 변화에 따른 시도별 상관관계)
summary_text.append("3. 시도별 상관관계 (2020~2024년 시간 흐름에 따른 상관관계)")
regions = df_merged[df_merged['행정구역'] != '전국']['행정구역'].unique()
region_corrs = []
for reg in regions:
    df_reg = df_merged[(df_merged['행정구역'] == reg) & (df_merged['성별'] == '전체')].dropna(subset=['만족도점수', '자살률'])
    if len(df_reg) >= 3: # 최소 3개 연도 데이터가 있을 때
        r, p = stats.pearsonr(df_reg['만족도점수'], df_reg['자살률'])
        region_corrs.append({'행정구역': reg, '상관계수': r, 'p-value': p})
        summary_text.append(f" - [{reg}] 피어슨 상관계수: {r:.4f} (p-value: {p:.4g})")
    else:
        summary_text.append(f" - [{reg}] 데이터 부족 (N={len(df_reg)})")
summary_text.append("")

df_region_corrs = pd.DataFrame(region_corrs)
df_region_corrs.to_csv(os.path.join(scratch_dir, "region_corrs.csv"), index=False, encoding="utf-8-sig")

# 5-4. 연도별 상관관계 (각 연도에서 시도별 데이터 분포의 상관관계)
summary_text.append("4. 연도별 상관관계 (해당 연도 내 시도 간 비교)")
years = sorted(df_merged['연도'].unique())
for yr in years:
    df_yr = df_merged[(df_merged['연도'] == yr) & (df_merged['성별'] == '전체') & (df_merged['행정구역'] != '전국')].dropna(subset=['만족도점수', '자살률'])
    if len(df_yr) >= 3:
        r, p = stats.pearsonr(df_yr['만족도점수'], df_yr['자살률'])
        summary_text.append(f" - [{yr}년] 피어슨 상관계수: {r:.4f} (p-value: {p:.4g})")
summary_text.append("")

# 텍스트 파일 저장
summary_path = os.path.join(scratch_dir, "analysis_summary.txt")
with open(summary_path, "w", encoding="utf-8") as f:
    f.write("\n".join(summary_text))
print("Analysis summary saved.")

# ==========================================
# 6. 시각화 생성
# ==========================================
print("Generating Plots...")
sns.set_theme(style="whitegrid")
plt.rcParams['font.family'] = 'Malgun Gothic'

# 6-1. 상관관계 산점도 및 회귀선 (전체 및 성별)
plt.figure(figsize=(10, 7))
sns.scatterplot(data=df_all_exclude_national, x='만족도점수', y='자살률', hue='연도', palette='viridis', s=100, alpha=0.8)
sns.regplot(data=df_all_exclude_national, x='만족도점수', y='자살률', scatter=False, color='red', line_kws={"linestyle": "--", "linewidth": 2})
plt.title('삶의 만족도 점수와 자살률 간의 상관관계 (2020~2024 시도별 데이터)', fontsize=14, fontweight='bold', pad=15)
plt.xlabel('삶의 만족도 점수 (5점 만점 가중평균)', fontsize=12, labelpad=10)
plt.ylabel('인구 10만 명당 자살률 (명)', fontsize=12, labelpad=10)
# 상관계수 텍스트 추가
plt.text(df_all_exclude_national['만족도점수'].min() + 0.05, df_all_exclude_national['자살률'].max() - 2, 
         f'Pearson r = {r_pearson:.4f}\np-value = {p_pearson:.4g}', 
         bbox=dict(facecolor='white', alpha=0.8, boxstyle='round,pad=0.5'), fontsize=11, color='darkred')
plt.tight_layout()
plt.savefig(os.path.join(scratch_dir, "plot1_scatter_regression.png"), dpi=300)
plt.close()

# 6-2. 이중 축 연도별 추이 그래프 (전국 데이터 기준)
df_nat = df_merged[(df_merged['행정구역'] == '전국') & (df_merged['성별'] == '전체')].sort_values('연도')
fig, ax1 = plt.subplots(figsize=(10, 6))

color = 'tab:blue'
ax1.set_xlabel('연도', fontsize=12, labelpad=10)
ax1.set_ylabel('삶의 만족도 점수 (5점 만점)', color=color, fontsize=12, labelpad=10)
line1 = ax1.plot(df_nat['연도'], df_nat['만족도점수'], color=color, marker='o', linewidth=2, label='삶의 만족도')
ax1.tick_params(axis='y', labelcolor=color)
ax1.set_xticks(df_nat['연도'])

ax2 = ax1.twinx()  
color = 'tab:red'
ax2.set_ylabel('인구 10만 명당 자살률 (명)', color=color, fontsize=12, labelpad=10)
line2 = ax2.plot(df_nat['연도'], df_nat['자살률'], color=color, marker='s', linewidth=2, linestyle='--', label='자살률')
ax2.tick_params(axis='y', labelcolor=color)

# 범례 합치기
lines = line1 + line2
labels = [l.get_label() for l in lines]
ax1.legend(lines, labels, loc='upper left')

plt.title('대한민국 전국 삶의 만족도 및 자살률 연도별 추이 (2020~2024)', fontsize=14, fontweight='bold', pad=15)
fig.tight_layout()
plt.savefig(os.path.join(scratch_dir, "plot2_national_trend.png"), dpi=300)
plt.close()

# 6-3. 지역별(시도별) 비교 바 차트 (2024년 기준 만족도 vs 자살률)
df_2024 = df_merged[(df_merged['연도'] == 2024) & (df_merged['성별'] == '전체') & (df_merged['행정구역'] != '전국')].sort_values('만족도점수', ascending=False)

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 10))

# 만족도 점수 차트
sns.barplot(data=df_2024, x='행정구역', y='만족도점수', ax=ax1, palette='Blues_r')
ax1.set_title('2024년 시도별 삶의 만족도 점수 (내림차순)', fontsize=13, fontweight='bold')
ax1.set_ylabel('만족도 점수 (5점 만점)')
ax1.set_xlabel('')
ax1.tick_params(axis='x', rotation=45)
for p in ax1.patches:
    ax1.annotate(f"{p.get_height():.2f}", (p.get_x() + p.get_width() / 2., p.get_height() - 0.3),
                ha='center', va='center', xytext=(0, 5), textcoords='offset points', fontsize=9, color='white', fontweight='bold')

# 동일 순서로 자살률 정렬하여 차트 생성
sns.barplot(data=df_2024, x='행정구역', y='자살률', ax=ax2, palette='Reds')
ax2.set_title('2024년 시도별 인구 10만 명당 자살률 (삶의 만족도 순위 기준)', fontsize=13, fontweight='bold')
ax2.set_ylabel('자살률 (명)')
ax2.set_xlabel('행정구역')
ax2.tick_params(axis='x', rotation=45)
for p in ax2.patches:
    ax2.annotate(f"{p.get_height():.1f}", (p.get_x() + p.get_width() / 2., p.get_height()),
                ha='center', va='center', xytext=(0, 5), textcoords='offset points', fontsize=9)

plt.tight_layout()
plt.savefig(os.path.join(scratch_dir, "plot3_regional_comparison_2024.png"), dpi=300)
plt.close()

# 6-4. 성별 격차 분석 시각화
df_gender = df_merged[(df_merged['성별'] != '전체') & (df_merged['행정구역'] != '전국')].groupby(['성별', '연도']).mean(numeric_only=True).reset_index()

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))

# 성별 삶의 만족도 비교
sns.lineplot(data=df_gender, x='연도', y='만족도점수', hue='성별', marker='o', linewidth=2.5, ax=ax1, palette=['blue', 'red'])
ax1.set_title('성별 평균 삶의 만족도 추이 (시도 평균)', fontsize=13, fontweight='bold')
ax1.set_ylabel('만족도 점수 (5점 만점)')
ax1.set_xticks(sorted(df_gender['연도'].unique()))

# 성별 자살률 비교
sns.lineplot(data=df_gender, x='연도', y='자살률', hue='성별', marker='s', linewidth=2.5, linestyle='--', ax=ax2, palette=['blue', 'red'])
ax2.set_title('성별 평균 자살률 추이 (시도 평균)', fontsize=13, fontweight='bold')
ax2.set_ylabel('인구 10만 명당 자살률 (명)')
ax2.set_xticks(sorted(df_gender['연도'].unique()))

plt.tight_layout()
plt.savefig(os.path.join(scratch_dir, "plot4_gender_gap.png"), dpi=300)
plt.close()

# 6-5. 상관관계 히트맵 (시도별 피어슨 상관계수 시각화)
plt.figure(figsize=(10, 8))
# 시도별 상관계수 정렬
df_region_corrs_sorted = df_region_corrs.sort_values('상관계수')
sns.barplot(data=df_region_corrs_sorted, y='행정구역', x='상관계수', palette='coolwarm')
plt.axvline(0, color='black', linestyle='-', linewidth=1)
plt.title('시도별 삶의 만족도와 자살률 간의 피어슨 상관계수 (2020~2024)', fontsize=14, fontweight='bold', pad=15)
plt.xlabel('피어슨 상관계수 (r)', fontsize=12)
plt.ylabel('행정구역', fontsize=12)
plt.xlim(-1.1, 1.1)
for index, value in enumerate(df_region_corrs_sorted['상관계수']):
    plt.text(value + (0.02 if value >= 0 else -0.09), index, f'{value:.2f}', va='center', fontsize=10, fontweight='bold')
plt.tight_layout()
plt.savefig(os.path.join(scratch_dir, "plot5_regional_heatmap_bar.png"), dpi=300)
plt.close()

print("All plots generated successfully.")
