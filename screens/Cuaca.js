import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Kode cuaca dari API (standar WMO) diubah menjadi teks Indonesia.
function deskripsi(kode) {
  if (kode === 0) return 'Cerah';
  if (kode <= 3) return 'Berawan';
  if (kode === 45 || kode === 48) return 'Berkabut';
  if (kode >= 51 && kode <= 57) return 'Gerimis';
  if (kode >= 61 && kode <= 67) return 'Hujan';
  if (kode >= 71 && kode <= 77) return 'Salju';
  if (kode >= 80 && kode <= 82) return 'Hujan lebat';
  if (kode >= 95) return 'Badai petir';
  return 'Tidak diketahui';
}

// `route.params` berisi data yang dikirim dari layar sebelumnya.
export default function Cuaca({ route }) {
  const { kota } = route.params;

  // Tiga keadaan yang selalu ada saat mengambil data dari internet:
  const [data, setData] = useState(null);   // berhasil
  const [memuat, setMemuat] = useState(true); // sedang memuat
  const [error, setError] = useState('');   // gagal

  useEffect(() => {
    async function ambil() {
      try {
        const url =
          'https://api.open-meteo.com/v1/forecast' +
          `?latitude=${kota.latitude}&longitude=${kota.longitude}` +
          '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
          '&timezone=auto';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Server bermasalah');
        setData(await res.json());
      } catch (e) {
        setError('Gagal mengambil data cuaca. Periksa koneksi internet.');
      } finally {
        setMemuat(false);
      }
    }
    ambil();
  }, [kota.latitude, kota.longitude]); // jalan lagi jika koordinat berubah

  if (memuat) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" color="#1B2A41" />
      </View>
    );
  }
  if (error !== '') {
    return (
      <View style={styles.tengah}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  const { current, daily } = data;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <View style={styles.kartu}>
        <Text style={styles.kota}>
          {[kota.name, kota.admin1].filter(Boolean).join(', ')}
        </Text>
        <Text style={styles.suhu}>{Math.round(current.temperature_2m)}°C</Text>
        <Text style={styles.kondisi}>{deskripsi(current.weather_code)}</Text>
        <Text style={styles.detail}>
          Kelembapan {current.relative_humidity_2m}%  •  Angin {current.wind_speed_10m} km/jam
        </Text>
      </View>

      <Text style={styles.judulBagian}>Prakiraan 7 hari</Text>
      {/* daily.time, daily.temperature_2m_max, dst. adalah array sejajar.
          Index i yang sama = hari yang sama (mirip zip() di Python). */}
      {daily.time.map((tgl, i) => (
        <View key={tgl} style={styles.baris}>
          <Text style={styles.hari}>{HARI[new Date(tgl + 'T00:00:00').getDay()]}</Text>
          <Text style={styles.kondisiHari}>{deskripsi(daily.weather_code[i])}</Text>
          <Text style={styles.rentang}>
            {Math.round(daily.temperature_2m_min[i])}° / {Math.round(daily.temperature_2m_max[i])}°
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F5' },
  tengah: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F7F5', padding: 24 },
  error: { color: '#B42318', textAlign: 'center' },
  kartu: { backgroundColor: '#1B2A41', borderRadius: 12, padding: 24, marginBottom: 24 },
  kota: { color: '#CBD2D9', fontSize: 16 },
  suhu: { color: '#FFFFFF', fontSize: 64, fontWeight: '700', marginVertical: 4 },
  kondisi: { color: '#FFFFFF', fontSize: 20 },
  detail: { color: '#CBD2D9', fontSize: 14, marginTop: 12 },
  judulBagian: { fontSize: 18, fontWeight: '700', color: '#1B2A41', marginBottom: 12 },
  baris: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  hari: { width: 48, fontWeight: '600', color: '#1B2A41' },
  kondisiHari: { flex: 1, color: '#52606D' },
  rentang: { color: '#1B2A41', fontWeight: '600' },
});
