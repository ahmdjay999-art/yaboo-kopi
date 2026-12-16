
import { useState } from 'react';
import {
  Bot,
  Send,
  User,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { sendAdvisorQuestion } from '../services/apiService';

function AIAdvisorPage({ analysis }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    const submittedQuestion = question.trim();

    if (submittedQuestion.length < 3 || loading) {
      return;
    }

    setError('');
    setQuestion('');
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: submittedQuestion,
      },
    ]);

    try {
      const result = await sendAdvisorQuestion({
        question: submittedQuestion,
        analysisContext: analysis,
      });

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: result.jawaban || 'AI Advisor tidak memberikan jawaban.',
          mode: result.mode_sumber,
        },
      ]);
    } catch (err) {
      setError(
        err.message || 'Gagal menghubungi AI Advisor. Silakan coba lagi.',
      );
      setQuestion(submittedQuestion);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    'Bagaimana kondisi penjualan berdasarkan hasil analisis?',
    'Bahan baku apa yang perlu diprioritaskan untuk belanja?',
    'Bagaimana cara mengoptimalkan anggaran pembelian bahan?',
  ];

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <header>
        <span style={{ color: '#d97736', fontSize: 12, fontWeight: 700 }}>
          KONSULTASI BISNIS
        </span>

        <h1 style={{ margin: '7px 0' }}>AI Advisor</h1>

        <p style={{ color: '#777', margin: 0 }}>
          Konsultasikan kondisi bisnis dan kebutuhan pengadaan bahan baku
          berdasarkan hasil analisis POS.
        </p>
      </header>

      <section style={{
        background: 'linear-gradient(120deg, #fff7ed, #fff)',
        border: '1px solid #f1dfcf',
        borderRadius: 15,
        padding: 22,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}>
        <div style={{
          background: '#fce7d7',
          color: '#c56b2c',
          borderRadius: 14,
          width: 52,
          height: 52,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}>
          <Sparkles size={27} />
        </div>

        <div>
          <h3 style={{ margin: '0 0 5px' }}>
            Yaboo AI Business Advisor
          </h3>

          <p style={{ margin: 0, color: '#777', fontSize: 13 }}>
            Asisten cerdas perencanaan stok dan arus kas Yaboo Kopi.
          </p>
        </div>
      </section>

      <section style={{
        background: '#fff',
        border: '1px solid #eee8e2',
        borderRadius: 15,
        overflow: 'hidden',
      }}>
        <div style={{
          padding: 17,
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bot color="#d97736" size={23} />
            <strong>Percakapan dengan AI Advisor</strong>
          </div>

          <span style={{
            fontSize: 11,
            padding: '5px 9px',
            borderRadius: 20,
            background: analysis ? '#dcfce7' : '#fef3c7',
            color: analysis ? '#166534' : '#92400e',
          }}>
            {analysis ? 'Konteks POS tersedia' : 'Tanpa konteks POS'}
          </span>
        </div>

        <div style={{
          padding: 20,
          minHeight: 320,
          maxHeight: 520,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 17,
        }}>
          {messages.length === 0 && (
            <div style={{
              textAlign: 'center',
              margin: 'auto',
              maxWidth: 440,
              padding: 20,
            }}>
              <Bot size={45} color="#d97736" />
              <h3>Halo! Ada yang bisa saya bantu?</h3>

              <p style={{ color: '#888', lineHeight: 1.7 }}>
                Ajukan pertanyaan seputar penjualan, kebutuhan bahan baku,
                dan rekomendasi pengadaan.
              </p>

              <div style={{
                display: 'grid',
                gap: 9,
                marginTop: 22,
              }}>
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => setQuestion(suggestion)}
                    style={{
                      background: '#fffaf5',
                      border: '1px solid #f1dfcf',
                      borderRadius: 10,
                      padding: 12,
                      color: '#795238',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => {
            const isUser = message.role === 'user';

            return (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  gap: 9,
                  alignItems: 'flex-start',
                }}
              >
                {!isUser && (
                  <Bot
                    size={21}
                    color="#d97736"
                    style={{ flexShrink: 0, marginTop: 8 }}
                  />
                )}

                <div style={{
                  maxWidth: '85%',
                  background: isUser ? '#d97736' : '#f7f5f2',
                  color: isUser ? '#fff' : '#333',
                  padding: '13px 16px',
                  borderRadius: 13,
                  lineHeight: 1.7,
                  fontSize: 14,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}>
                  {message.content}

                  {message.mode && (
                    <div style={{
                      fontSize: 10,
                      opacity: 0.7,
                      marginTop: 9,
                    }}>
                      Sumber: {message.mode}
                    </div>
                  )}
                </div>

                {isUser && (
                  <User
                    size={21}
                    color="#d97736"
                    style={{ flexShrink: 0, marginTop: 8 }}
                  />
                )}
              </div>
            );
          })}

          {loading && (
            <div style={{
              display: 'flex',
              gap: 9,
              alignItems: 'center',
              color: '#888',
              fontSize: 13,
            }}>
              <LoaderCircle size={19} className="ai-loading-icon" />
              AI Advisor sedang menyiapkan jawaban...
            </div>
          )}

          {error && (
            <div style={{
              padding: 12,
              borderRadius: 9,
              background: '#fef2f2',
              color: '#b91c1c',
              fontSize: 13,
              display: 'flex',
              gap: 8,
            }}>
              <AlertCircle size={18} />
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            gap: 10,
            padding: 15,
            borderTop: '1px solid #eee',
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Tanyakan sesuatu tentang bisnis Yaboo Kopi..."
            disabled={loading}
            minLength={3}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '13px 15px',
              border: '1px solid #e5ded7',
              borderRadius: 10,
              outlineColor: '#d97736',
              fontSize: 14,
            }}
          />

          <button
            type="submit"
            disabled={loading || question.trim().length < 3}
            style={{
              border: 0,
              borderRadius: 10,
              background: '#d97736',
              color: '#fff',
              padding: '0 19px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading || question.trim().length < 3 ? 0.55 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Send size={17} />
            <span>Kirim</span>
          </button>
        </form>
      </section>

      <p style={{ color: '#999', fontSize: 12 }}>
        Jawaban AI dihasilkan melalui layanan Yaboo Kopi.
        Informasi analisis POS terakhir disertakan sebagai konteks
        apabila tersedia.
      </p>
    </div>
  );
}

export default AIAdvisorPage;
