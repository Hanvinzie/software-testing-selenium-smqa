import http from 'k6/http';
import { check, sleep } from 'k6';

// melakukan konfigurasi Load Testing: 10 Virtual Users selama 15 detik
export const options = {
  vus: 10,
  duration: '15s',
};

export default function () {
  // kirim HTTP GET ke endpoint public testing k6
  const res = http.get('https://test.k6.io');

  // verifikasi status response HTTP 200
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1); // jeda 1 detik per permintaan per user
}