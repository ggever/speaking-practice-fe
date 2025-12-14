# Tích hợp Azure Pronunciation Assessment

## 📦 Cài đặt Dependencies

Chạy lệnh sau để cài đặt Azure Speech SDK và cookie management:

```bash
npm install microsoft-cognitiveservices-speech-sdk js-cookie @types/js-cookie
```

## 🔧 Cấu hình Backend API

**Không cần environment variables!** Token và region được lấy tự động từ backend API.

### Backend API Endpoint cần có:

```
GET /ielts/aToken
```

**Response format**:
```json
{
  "token": "your_azure_access_token",
  "region": "eastus"
}
```

### Backend Implementation Example (NestJS):

```typescript
@Get('/ielts/aToken')
async getAzureToken() {
  // Generate Azure Speech token from your subscription key
  const subscriptionKey = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  
  // Call Azure token endpoint to get temporary token
  const response = await fetch(
    `https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
    {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': subscriptionKey,
      },
    }
  );
  
  const token = await response.text();
  
  return {
    token,
    region,
  };
}
```

**Token cache**: Token được cache trong cookie 9 phút (Azure token có hiệu lực 10 phút), tự động refresh khi hết hạn.

## ✨ Tính năng đã tích hợp

### 1. **Chấm điểm đa chiều** (Từ Azure)
- ✅ **Accuracy Score**: Độ chính xác phát âm tổng thể
- ✅ **Pronunciation Score**: Điểm phát âm
- ✅ **Completeness Score**: Độ hoàn thiện (nói đủ từ)
- ✅ **Fluency Score**: Độ trôi chảy
- ✅ **Prosody Score**: Ngữ điệu, nhấn nhá

### 2. **Phân tích từng từ**
- Hiển thị accuracy score cho từng từ
- Highlight lỗi phát âm:
  - 🟢 **Xanh lá**: Phát âm tốt (>80%)
  - 🟡 **Vàng**: Cần cải thiện (60-80%)
  - 🔴 **Đỏ**: Lỗi phát âm (<60% hoặc ErrorType != None)
- Hiển thị loại lỗi (Omission, Mispronunciation, Insertion, etc.)

### 3. **Xử lý song song**
- Backend API (transcript, vocabulary, grammar, coherence) và Azure Pronunciation Assessment chạy song song
- Kết quả trả về nhanh hơn

## 🎯 Luồng hoạt động

1. User record audio → Stop
2. Click "Submit Answer"
3. Hệ thống:
   - **Lấy Azure Speech token từ backend** (cache 9 phút trong cookie)
   - Upload audio lên S3
   - **Đồng thời**:
     - Gọi backend API → Nhận transcript + scores (vocabulary, grammar, coherence)
     - Gọi Azure Speech SDK với token → Nhận pronunciation details (word-level analysis)
4. Hiển thị kết quả tổng hợp

## 🔐 Bảo mật Token

- ✅ **Không lưu subscription key ở frontend** - Chỉ lưu temporary token
- ✅ Token có hiệu lực 10 phút, tự động refresh
- ✅ Token được cache trong cookie để tránh gọi API liên tục
- ✅ Backend kiểm soát access token generation

## 📊 Giao diện kết quả

### Màn hình kết quả bao gồm:

1. **Overall Score Card**: Điểm tổng (từ backend)
2. **Phân tích chi tiết**:
   - Trôi chảy và mạch lạc
   - Từ vựng
   - Ngữ pháp
   - Phát âm (tổng quan)
3. **Chi tiết Phát âm từng từ** (từ Azure):
   - 5 điểm số chi tiết (Accuracy, Pronunciation, Completeness, Fluency, Prosody)
   - Danh sách từng từ với màu code theo độ chính xác
   - Highlight lỗi phát âm

## 🔍 Cấu trúc Code

### Util `azureSpeechToken.ts`
- Lấy Azure Speech token từ backend API `/ielts/aToken`
- Cache token trong cookie 9 phút
- Tự động refresh khi hết hạn
- Parse token format: `region:token`

### Hook `useAzurePronunciation.ts`
- Gọi `getAzureSpeechToken()` để lấy token
- Convert audio WebM → WAV (Azure yêu cầu)
- Cấu hình Azure Speech SDK với `fromAuthorizationToken`
- Gọi Pronunciation Assessment API
- Trả về kết quả phân tích

### Hook `useBackendAPI.ts`
- Tích hợp `useAzurePronunciation`
- Gọi song song backend + Azure
- Lưu cả transcript (backend) + pronunciationDetails (Azure)

### Component `page.tsx`
- Hiển thị kết quả từ cả 2 nguồn
- Component `PronunciationDetailsSection`: Render word-level details
- Color coding cho từng từ theo accuracy score

## 🚀 Sử dụng

Sau khi cấu hình backend API endpoint `/ielts/aToken`:

1. Start dev server: `npm run dev`
2. Vào trang practice
3. Record câu trả lời
4. Submit → Xem kết quả chi tiết phát âm

## 📝 Notes

- **Không cần Azure credentials ở frontend** - Backend quản lý subscription key
- Azure Speech SDK yêu cầu audio format WAV 16kHz mono
- Đã implement audio converter (WebM → WAV) tự động
- Token được cache 9 phút để tối ưu performance
- Pronunciation assessment chỉ chạy khi backend trả về token hợp lệ
- Nếu Azure fail, backend API vẫn trả về kết quả bình thường

## 🐛 Troubleshooting

### Lỗi: "Failed to get Azure Speech token from backend"
- Kiểm tra backend API `/ielts/aToken` có hoạt động không
- Verify backend trả về đúng format: `{ token: string, region: string }`

### Lỗi: "Recognition failed"
- Kiểm tra token có hợp lệ không (gọi thử API `/ielts/aToken`)
- Kiểm tra region đúng chưa (ví dụ: `eastus`, `westus`)
- Kiểm tra audio có convert sang WAV thành công không

## 🔗 Tài liệu tham khảo

- [Azure Speech SDK Documentation](https://docs.microsoft.com/en-us/azure/cognitive-services/speech-service/)
- [Pronunciation Assessment](https://docs.microsoft.com/en-us/azure/cognitive-services/speech-service/how-to-pronunciation-assessment)
