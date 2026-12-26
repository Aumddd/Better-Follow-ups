const wwLang = (() => {
  const names = {'zh-CN':'简体中文',en:'English',ja:'日本語',ko:'한국어',es:'Español',fr:'Français',de:'Deutsch',pt:'Português',ru:'Русский','zh-TW':'繁體中文'}
  const codes = Object.keys(names)
  const messages = new Map()
  // Columns follow the language button's cycle, starting with the source string.
  for (const line of `
连接中断，请稍后重试。|Disconnected. Try again.|接続が切れました。再試行してください。|연결이 끊겼습니다. 다시 시도하세요.|Conexión perdida. Reintenta.|Connexion interrompue. Réessayez.|Verbindung unterbrochen. Erneut versuchen.|Conexão interrompida. Tente novamente.|Соединение прервано. Повторите попытку.|連線中斷，請重試。
此密钥无法使用 DeepSeek Flash。|DeepSeek Flash unavailable for this key.|このキーでは DeepSeek Flash を利用できません。|이 키로 DeepSeek Flash를 사용할 수 없습니다.|DeepSeek Flash no disponible con esta clave.|DeepSeek Flash indisponible avec cette clé.|DeepSeek Flash für diesen Key nicht verfügbar.|DeepSeek Flash indisponível para esta chave.|DeepSeek Flash недоступен для этого ключа.|此金鑰無法使用 DeepSeek Flash。
服务返回错误，请检查模型或额度。|Service error. Check model or quota.|エラー。モデルと利用枠を確認してください。|오류. 모델과 할당량을 확인하세요.|Error. Revisa modelo y cuota.|Erreur. Vérifiez modèle et quota.|Fehler. Modell und Kontingent prüfen.|Erro. Confira modelo e cota.|Ошибка. Проверьте модель и квоту.|服務錯誤，請檢查模型或額度。
无法读取配置，请重新加载插件。|Reload the extension to read settings.|拡張機能を再読み込みしてください。|확장 프로그램을 다시 로드하세요.|Recarga la extensión.|Rechargez l’extension.|Erweiterung neu laden.|Recarregue a extensão.|Перезагрузите расширение.|請重新載入擴充功能。
联邦学习示例|Federated learning trains a shared model on multiple devices while keeping raw data local.|連合学習では、元データを各端末に残したまま共通モデルを学習します。|연합 학습은 원본 데이터를 각 기기에 두고 공동 모델을 훈련합니다.|El aprendizaje federado entrena un modelo común sin centralizar los datos originales.|L’apprentissage fédéré entraîne un modèle commun en gardant les données brutes sur chaque appareil.|Beim föderierten Lernen trainieren Geräte ein gemeinsames Modell. Rohdaten bleiben lokal.|O aprendizado federado treina um modelo comum mantendo os dados originais em cada dispositivo.|При федеративном обучении устройства обучают общую модель, не передавая исходные данные.|聯邦學習讓多台裝置共同訓練模型，原始資料保留在各自的裝置上。
追问|Ask|質問|질문|Preguntar|Demander|Fragen|Perguntar|Спросить|追問
解释一下|Explain this|説明して|설명해 줘|Explícalo|Explique-moi|Erklären|Explique|Объясни|解釋一下
举个例子|Give an example|例を挙げて|예를 들어 줘|Dame un ejemplo|Un exemple|Beispiel geben|Dê um exemplo|Приведи пример|舉個例子
想问些什么？|Ask a question…|質問を入力…|질문 입력…|¿Qué quieres saber?|Votre question…|Frage stellen…|O que quer saber?|Задайте вопрос…|想問些什麼？
模拟回答|Demo|デモ|데모|Demo|Démo|Demo|Demo|Демо|模擬回答
返回上一层|Back|戻る|뒤로|Volver|Retour|Zurück|Voltar|Назад|返回上一層
收起追问|Close|閉じる|닫기|Cerrar|Fermer|Schließen|Fechar|Закрыть|收起追問
拖动窗口，双击恢复自动定位|Drag to move, double-click to reset|ドラッグで移動、ダブルクリックでリセット|드래그로 이동, 더블 클릭으로 초기화|Arrastra para mover, doble clic para restablecer|Glisser pour déplacer, double-clic pour réinitialiser|Ziehen zum Verschieben, Doppelklick zum Zurücksetzen|Arraste para mover, clique duas vezes para redefinir|Перетащите для перемещения, двойной щелчок для сброса|拖曳視窗，按兩下恢復自動定位
停止生成|Stop|停止|중지|Detener|Arrêter|Anhalten|Parar|Остановить|停止生成
发送追问|Send|送信|보내기|Enviar|Envoyer|Senden|Enviar|Отправить|送出追問
正在回答…|Answering…|回答中…|답변 중…|Respondiendo…|Réponse en cours…|Antwort wird erstellt…|Respondendo…|Генерация…|回答中…
正在读取设置…|Loading…|読込中…|로딩 중…|Cargando…|Chargement…|Laden…|Carregando…|Загрузка…|載入中…
已停止生成|Stopped|停止しました|중지됨|Detenido|Arrêté|Angehalten|Interrompido|Остановлено|已停止生成
切换语言|Change language|言語を変更|언어 변경|Cambiar idioma|Changer de langue|Sprache wechseln|Mudar idioma|Сменить язык|切換語言
API 设置|API settings|API 設定|API 설정|Ajustes de API|Paramètres API|API-Einstellungen|Configurações da API|Настройки API|API 設定
获取 DeepSeek API Key ↗|Get a DeepSeek key ↗|DeepSeek キーを取得 ↗|DeepSeek 키 발급 ↗|Obtener clave DeepSeek ↗|Clé DeepSeek ↗|DeepSeek-Key holen ↗|Obter chave DeepSeek ↗|Получить ключ DeepSeek ↗|取得 DeepSeek API Key ↗
其他兼容接口|Other compatible APIs|他の互換 API|다른 호환 API|Otras API compatibles|Autres API compatibles|Andere kompatible APIs|Outras APIs compatíveis|Другие совместимые API|其他相容 API
API 基础地址|API base URL|API ベース URL|API 기본 URL|URL base de la API|URL de base de l’API|API-Basis-URL|URL base da API|Базовый URL API|API 基底網址
模型名称|Model ID|モデル ID|모델 ID|ID del modelo|ID du modèle|Modell-ID|ID do modelo|ID модели|模型名稱
接口说明|Use HTTPS and /chat/completions. Leave both blank for DeepSeek Flash.|HTTPS と /chat/completions に対応。両方空欄で DeepSeek Flash。|HTTPS 및 /chat/completions 지원. 둘 다 비우면 DeepSeek Flash를 사용합니다.|Usa HTTPS y /chat/completions. Deja ambos en blanco para DeepSeek Flash.|HTTPS et /chat/completions requis. Laissez les deux champs vides pour DeepSeek Flash.|HTTPS und /chat/completions erforderlich. Für DeepSeek Flash beide Felder leer lassen.|Use HTTPS e /chat/completions. Deixe ambos vazios para DeepSeek Flash.|Нужны HTTPS и /chat/completions. Оставьте оба поля пустыми для DeepSeek Flash.|使用 HTTPS 和 /chat/completions。兩欄留空即使用 DeepSeek Flash。
隐私说明|Key stored locally without encryption. Questions, selected text, context and recent replies go to your provider. Charges may apply. Use trusted URLs only.|キーは端末に暗号化せず保存。質問、選択文、前後の文と直近の会話を送信します。料金が発生する場合があります。信頼できる URL のみ使用してください。|키는 기기에 암호화 없이 저장됩니다. 질문, 선택문, 문맥과 최근 대화가 제공업체에 전송되며 요금이 부과될 수 있습니다. 신뢰하는 URL만 사용하세요.|Clave local sin cifrar. El proveedor recibe preguntas, selección, contexto e historial reciente y puede cobrar. Usa solo URL fiables.|Clé locale non chiffrée. Le fournisseur reçoit les questions, la sélection, le contexte et les échanges récents. Frais possibles. Utilisez des URL fiables.|Schlüssel lokal unverschlüsselt gespeichert. Fragen, Auswahl, Kontext und letzte Nachrichten gehen an den Anbieter. Kosten möglich. Nur vertrauenswürdige URLs nutzen.|Chave local sem criptografia. O provedor recebe perguntas, seleção, contexto e histórico recente e pode cobrar. Use URLs confiáveis.|Ключ хранится локально без шифрования. Вопросы, выделение, контекст и недавняя переписка передаются провайдеру. Возможна плата. Используйте надёжные URL.|金鑰僅存本機，未加密。提問、選文、上下文及近期對話會傳給所選服務並依其標準計費。請只使用可信網址。
验证并保存|Verify and save|確認して保存|확인 후 저장|Verificar y guardar|Vérifier et enregistrer|Prüfen und speichern|Verificar e salvar|Проверить и сохранить|驗證並儲存
保存自定义接口|Save custom API|カスタム API を保存|사용자 API 저장|Guardar API|Enregistrer l’API|Eigene API speichern|Salvar API|Сохранить API|儲存自訂 API
自定义 API|Custom API|カスタム API|사용자 API|API propia|API personnalisée|Eigene API|API própria|Свой API|自訂 API
已保存 · 输入新密钥替换|Saved · Enter a new key to replace|保存済み · 新しいキーで置換|저장됨 · 새 키 입력 시 교체|Guardada · Escribe otra para cambiar|Enregistrée · Saisir une clé pour remplacer|Gespeichert · Neuen Key zum Ersetzen eingeben|Salva · Insira outra para trocar|Сохранён · Введите новый для замены|已儲存 · 輸入新金鑰替換
测试说明|One test sends only “Reply OK” to the saved API. A small fee may apply.|保存した API に「OK とだけ回答」を1回送信。少額の費用が発生する場合があります。|저장된 API에 ‘OK만 답변’을 한 번 전송합니다. 소액이 부과될 수 있습니다.|Se envía «Responde OK» una vez a la API guardada. Puede tener un coste pequeño.|Envoie « Réponds OK » une fois à l’API enregistrée. Frais minimes possibles.|Sendet einmal „Antworte mit OK“ an die gespeicherte API. Geringe Kosten möglich.|Envia “Responda OK” uma vez à API salva. Pode haver um pequeno custo.|В сохранённый API отправится один запрос «Ответь OK». Возможна небольшая плата.|僅向已儲存的 API 傳送一次「只回覆 OK」，可能產生少量費用。
测试已保存的 API|Test saved API|保存した API をテスト|저장된 API 테스트|Probar API guardada|Tester l’API enregistrée|Gespeicherte API testen|Testar API salva|Проверить API|測試已儲存的 API
移除密钥，恢复模拟回答|Remove key and use demo|キーを削除してデモに戻る|키 삭제 후 데모 사용|Eliminar clave y usar demo|Supprimer la clé et revenir à la démo|Key entfernen und Demo nutzen|Remover chave e usar demo|Удалить ключ и включить демо|移除金鑰，恢復模擬回答
正在连接…|Connecting…|接続中…|연결 중…|Conectando…|Connexion…|Verbinden…|Conectando…|Подключение…|連線中…
验证成功，可以回到对话页追问了。|Verified and saved.|確認して保存しました。|확인 및 저장 완료|Verificada y guardada.|Vérifiée et enregistrée.|Geprüft und gespeichert.|Verificada e salva.|Проверено и сохранено.|已驗證並儲存。
已保存，首次提问时验证接口。|Saved. Verified on first question.|保存しました。初回の質問時に確認します。|저장됨. 첫 질문 시 확인합니다.|Guardada. Se verificará al preguntar.|Enregistrée. Vérification à la première question.|Gespeichert. Prüfung bei der ersten Frage.|Salva. Verificação na primeira pergunta.|Сохранено. Проверка при первом вопросе.|已儲存，首次提問時驗證。
已移除密钥。|Key removed.|キーを削除しました。|키 삭제됨|Clave eliminada.|Clé supprimée.|Key entfernt.|Chave removida.|Ключ удалён.|已移除金鑰。
请粘贴有效的密钥。|Enter a valid key.|有効なキーを入力してください。|유효한 키를 입력하세요.|Introduce una clave válida.|Saisissez une clé valide.|Gültigen Key eingeben.|Insira uma chave válida.|Введите действующий ключ.|請輸入有效金鑰。
请同时填写基础地址和模型名称。|Enter both URL and model ID.|URL とモデル ID が必要です。|URL과 모델 ID를 입력하세요.|Introduce URL e ID del modelo.|Indiquez l’URL et l’ID du modèle.|URL und Modell-ID angeben.|Informe URL e ID do modelo.|Укажите URL и ID модели.|請填寫網址與模型名稱。
请使用不带参数的 HTTPS 地址。|Use an HTTPS URL without parameters.|パラメータなしの HTTPS URL を使用してください。|매개변수 없는 HTTPS URL을 사용하세요.|Usa HTTPS sin parámetros.|Utilisez HTTPS sans paramètres.|HTTPS ohne Parameter verwenden.|Use HTTPS sem parâmetros.|Нужен URL HTTPS без параметров.|請使用不含參數的 HTTPS 網址。
未授权，设置未更改。|Permission denied. Settings unchanged.|許可されませんでした。設定変更なし。|권한 거부됨. 설정 유지.|Sin permiso. Sin cambios.|Accès refusé. Aucun changement.|Zugriff verweigert. Keine Änderung.|Sem permissão. Nada mudou.|Нет доступа. Настройки не изменены.|未授權，設定未變更。
正在测试已保存的模型…|Testing…|テスト中…|테스트 중…|Probando…|Test en cours…|Test läuft…|Testando…|Проверка…|測試中…
测试成功，收到流式回答 OK。|Streaming OK.|ストリーミング OK。|스트리밍 OK|Transmisión OK.|Flux OK.|Streaming OK.|Streaming OK.|Потоковый ответ OK.|串流回覆 OK。
测试成功，收到普通回答 OK。|Response OK.|応答 OK。|응답 OK|Respuesta OK.|Réponse OK.|Antwort OK.|Resposta OK.|Ответ OK.|回覆 OK。
收到的回答不是 OK。|Reply differed from OK.|応答が OK ではありません。|OK가 아닌 응답입니다.|Respuesta distinta de OK.|Réponse différente de OK.|Antwort weicht von OK ab.|Resposta diferente de OK.|Ответ отличается от OK.|收到的回覆不是 OK。
密钥无效，请检查 API Key。|Invalid API key.|API キーが無効です。|유효하지 않은 API 키|Clave API no válida.|Clé API invalide.|Ungültiger API-Key.|Chave de API inválida.|Неверный ключ API.|API 金鑰無效。
API 余额不足。|Insufficient API balance.|API 残高不足。|API 잔액 부족|Saldo insuficiente.|Solde insuffisant.|Guthaben reicht nicht aus.|Saldo insuficiente.|Недостаточно средств.|API 餘額不足。
无权使用该服务或模型。|Service or model unavailable for this key.|サービスまたはモデルの利用権限がありません。|서비스 또는 모델 접근 불가|Sin acceso al servicio o modelo.|Accès au service ou modèle refusé.|Kein Zugriff auf Dienst oder Modell.|Sem acesso ao serviço ou modelo.|Нет доступа к сервису или модели.|無權使用此服務或模型。
请检查接口地址和模型名称。|Check API URL and model ID.|URL とモデル ID を確認してください。|URL과 모델 ID를 확인하세요.|Revisa URL y modelo.|Vérifiez l’URL et le modèle.|URL und Modell prüfen.|Confira URL e modelo.|Проверьте URL и модель.|請檢查網址與模型名稱。
请求过多或额度不足，请稍后再试。|Rate or quota limit reached.|リクエスト数または利用枠の上限です。|요청 또는 할당량 초과|Límite de solicitudes o cuota alcanzado.|Limite de requêtes ou quota atteint.|Anfrage- oder Kontingentlimit erreicht.|Limite de pedidos ou cota atingido.|Превышен лимит запросов или квота.|請求過多或額度不足。
等待超时，请稍后再试。|Timed out. Try again.|タイムアウト。再試行してください。|시간 초과. 다시 시도하세요.|Tiempo agotado. Reintenta.|Délai dépassé. Réessayez.|Zeitüberschreitung. Erneut versuchen.|Tempo esgotado. Tente novamente.|Время истекло. Повторите попытку.|逾時，請重試。
连接失败，请检查网络和接口地址。|Connection failed. Check network and API URL.|接続失敗。ネットワークと URL を確認してください。|연결 실패. 네트워크와 URL을 확인하세요.|Error de conexión. Revisa la red y la URL.|Connexion impossible. Vérifiez réseau et URL.|Verbindung fehlgeschlagen. Netzwerk und URL prüfen.|Falha na conexão. Confira rede e URL.|Ошибка соединения. Проверьте сеть и URL.|連線失敗，請檢查網路與網址。
回答中断，未收到完整结果。|Response interrupted.|回答が中断されました。|답변이 중단되었습니다.|Respuesta interrumpida.|Réponse interrompue.|Antwort unterbrochen.|Resposta interrompida.|Ответ прерван.|回答中斷。
接口已更改，请确认后重新发送。|API changed. Check before resending.|API が変更されました。確認して再送してください。|API 변경됨. 확인 후 다시 보내세요.|API cambiada. Comprueba antes de reenviar.|API modifiée. Vérifiez avant de renvoyer.|API geändert. Vor erneutem Senden prüfen.|API alterada. Confira antes de reenviar.|API изменён. Проверьте перед повтором.|API 已變更，請確認後重送。
请刷新网页以加载新版插件。|Reload the page to update.|ページを再読み込みしてください。|페이지를 새로고침하세요.|Recarga la página.|Rechargez la page.|Seite neu laden.|Recarregue a página.|Обновите страницу.|請重新整理網頁。
请点击插件图标，重新授权接口地址。|Open WaitWhat and grant API access.|WaitWhat で API アクセスを許可してください。|WaitWhat에서 API 접근을 허용하세요.|Autoriza la API en WaitWhat.|Autorisez l’API dans WaitWhat.|API-Zugriff in WaitWhat erlauben.|Autorize a API no WaitWhat.|Разрешите доступ к API в WaitWhat.|請在 WaitWhat 重新授權 API。
未收到文字回答，请检查模型。|No text returned. Check the model.|応答なし。モデルを確認してください。|텍스트 없음. 모델을 확인하세요.|Sin texto. Revisa el modelo.|Aucun texte. Vérifiez le modèle.|Kein Text. Modell prüfen.|Sem texto. Confira o modelo.|Нет текста. Проверьте модель.|無文字回覆，請檢查模型。
演示|Demo only. Connect an API in WaitWhat for live answers.|デモです。回答を得るには WaitWhat で API を設定してください。|데모입니다. 실제 답변은 WaitWhat에서 API를 연결하세요.|Demostración. Conecta una API en WaitWhat para recibir respuestas.|Démo. Connectez une API dans WaitWhat pour obtenir des réponses.|Demo. Für echte Antworten eine API in WaitWhat einrichten.|Demonstração. Conecte uma API no WaitWhat para obter respostas.|Демо. Подключите API в WaitWhat для получения ответов.|目前為示範模式，請在 WaitWhat 設定 API 以取得實際回答。
梯度下降示例|Gradient descent reduces error by taking small steps downhill.|勾配降下法は坂を少しずつ下るように誤差を減らします。|경사 하강법은 내리막길을 조금씩 내려가듯 오차를 줄입니다.|El descenso de gradiente reduce el error con pequeños pasos cuesta abajo.|La descente de gradient réduit l’erreur par petits pas dans le sens de la pente descendante.|Beim Gradientenabstieg wird der Fehler mit kleinen Schritten bergab reduziert.|A descida do gradiente reduz o erro com pequenos passos ladeira abaixo.|Градиентный спуск уменьшает ошибку небольшими шагами вниз по склону.|梯度下降就像一步步下山，逐漸減少誤差。
`.trim().split('\n')) {
    const row = line.split('|')
    if (row.length !== codes.length) throw Error(row[0])
    messages.set(row[0],row)
  }
  const ui = chrome.i18n.getUILanguage()
  const fallback = /^zh/i.test(ui) ? (/TW|HK|MO|Hant/i.test(ui)?'zh-TW':'zh-CN') : ui.split('-')[0]
  let code
  function set(value) {
    code = codes.includes(value) ? value : codes.includes(fallback) ? fallback : 'en'
    return code
  }
  set()
  function t(key) {
    if (!key || code === 'zh-CN') return key
    return messages.get(key)?.[codes.indexOf(code)] || key
  }
  return {t,set,names,codes,get code(){return code}}
})()
