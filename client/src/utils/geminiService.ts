import { DatasetMetadata, ColumnInfo, NumericStats, InsightItem, HRMetrics, GeminiSettings } from '../types';

export async function generateAIReport(params: {
  metadata: DatasetMetadata;
  columns: ColumnInfo[];
  stats: Record<string, NumericStats>;
  correlationMatrix: any;
  insights: InsightItem[];
  isHR: boolean;
  hrMetrics?: HRMetrics | null;
  settings: GeminiSettings;
}): Promise<string> {
  const { metadata, columns, stats, insights, isHR, hrMetrics, settings } = params;

  if (!settings.apiKey) {
    throw new Error('Vui lòng cấu hình Gemini API Key trong phần Settings.');
  }

  // Construct prompt
  let prompt = `Bạn là một Chuyên gia Phân tích Dữ liệu (Data Analyst) giàu kinh nghiệm. Hãy viết một báo cáo phân tích dữ liệu chuyên sâu, chuyên nghiệp bằng Tiếng Việt dựa trên các thông số sau:

### 1. Thông tin Dataset
- Tổng số dòng: ${metadata.totalRows}
- Tổng số cột: ${metadata.totalColumns}
- Tỷ lệ dữ liệu thiếu: ${(metadata.missingRate * 100).toFixed(2)}%
- Cột số: ${metadata.numericColumns.join(', ')}
- Cột phân loại: ${metadata.categoricalColumns.join(', ')}

### 2. Các Insights chính phát hiện được
${insights.map(i => `- ${i.title}: ${i.description}`).join('\n')}

`;

  if (isHR && hrMetrics) {
    prompt += `### 3. Thông số Nhân sự (HR KPI)
- Tổng nhân sự: ${hrMetrics.headcount}
- Lương trung bình: ${Math.round(hrMetrics.avgSalary).toLocaleString()}
- Độ tuổi trung bình: ${hrMetrics.avgAge.toFixed(1)}
- Tỷ lệ nghỉ việc: ${(hrMetrics.turnoverRate * 100).toFixed(1)}%
`;
  }

  prompt += `
Vui lòng trình bày báo cáo bằng Markdown rõ ràng, đẹp mắt, chia thành 10 phần sau:
1. Tóm tắt dữ liệu
2. Các KPI chính
3. Điểm nổi bật
4. Xu hướng (nếu có)
5. Các bất thường (nếu có)
6. Điểm cần chú ý
7. Khuyến nghị cho HR (hoặc khuyến nghị chung nếu không phải dữ liệu HR)
8. Khuyến nghị cho CEO
9. Các biểu đồ/chỉ số đáng quan tâm để dashboard hiển thị
10. Kết luận tổng thể

Hãy viết với văn phong chuyên nghiệp, dễ hiểu cho cấp quản lý. Không cần giải thích bạn là AI.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent?key=${settings.apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: settings.temperature,
          maxOutputTokens: settings.maxOutputTokens,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Lỗi khi gọi Gemini API');
    }

    const data = await response.json();
    if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
      return data.candidates[0].content.parts[0].text;
    }
    
    throw new Error('Định dạng phản hồi từ API không hợp lệ');
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}
