// 페이지에서 메인 콘텐츠를 가져와 복사하는 함수
function copyContentFromPage(pageUrl) {
    fetch(pageUrl) // 해당 URL의 페이지 데이터를 가져옴
        .then(response => response.text()) // 응답을 텍스트로 변환
        .then(html => {
            // 임시로 HTML 요소를 만들어 파싱
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // 페이지 내에서 <main> 태그의 내용을 찾음
            // (주의: 외부 HTML을 파싱할 때 'main' 태그가 존재하지 않을 수 있습니다.
            // 이 경우, doc.querySelector('main')이 null을 반환하여 오류가 발생할 수 있습니다.)
            const mainElement = doc.querySelector('main');
            const mainContent = mainElement ? mainElement.innerText : '';
            
            // 클립보드에 복사
            copyToClipboard(mainContent);
        })
        .catch(err => console.error('페이지를 가져오는 중 오류 발생:', err));
}

// 클립보드에 텍스트를 복사하는 함수 (Modern API 사용)
function copyToClipboard(text) {
    // navigator.clipboard.writeText를 사용하여 최신 방식으로 복사 시도
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => {
                showCopySuccessUI(); // 복사 성공 시 UI 띄우기
            })
            .catch(err => {
                console.error('클립보드 API를 통한 복사 실패:', err);
                // 실패 시, 기존 방식(execCommand)으로 폴백(Fallback) 시도
                fallbackCopyToClipboard(text);
            });
    } else {
        // 보안 컨텍스트가 아니거나 API를 지원하지 않을 경우, 기존 방식 사용
        fallbackCopyToClipboard(text);
    }
}

// 구형 API (document.execCommand)를 사용한 폴백 복사 함수
function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    // iOS에서 보이지 않으면서 복사가 작동하도록 스타일 설정
    textarea.style.position = 'fixed';
    textarea.style.opacity = 0; 
    document.body.appendChild(textarea);
    textarea.select();

    try {
        const success = document.execCommand('copy');
        if (success) {
            showCopySuccessUI(); // 복사 성공 시 UI 띄우기
        } else {
            console.error('document.execCommand를 통한 복사 실패');
        }
    } catch (err) {
        console.error('복사 실패:', err);
    }
    document.body.removeChild(textarea); // 임시 텍스트 영역 제거
}


// 복사 완료 UI (토스트 메시지)를 띄우는 함수
function showCopySuccessUI() {
    const message = "복사됨";
    // 1. <main> 요소를 먼저 찾습니다.
    const mainElement = document.querySelector('main');
    
    if (!mainElement) {
        console.error("복사 완료 UI를 추가할 <main> 요소를 찾을 수 없습니다.");
        return; // <main>이 없으면 함수 실행 중단
    }
    
    let toast = document.getElementById('copy-toast');

    if (!toast) {
        // UI 요소가 없으면 새로 생성
        toast = document.createElement('div');
        toast.id = 'copy-toast';
        toast.className = 'copy-toast';
        
        // 2. 생성된 요소를 <main>의 자식으로 추가합니다. (수정된 부분)
        mainElement.appendChild(toast); 
    }

    // 메시지 설정 및 표시
    toast.textContent = message;
    toast.classList.add('show');

    // 2초 후 사라지도록 설정
    setTimeout(() => {
        toast.classList.remove('show');
    }, 800);
}

// 주석: 기존 코드에서 alert('복사 완료: ' + text); 이 부분이
// copyToClipboard 함수 내부에 있었는데, 위의 코드에서는 showCopySuccessUI() 함수 호출로 대체되었습니다.