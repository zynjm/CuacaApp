import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// `navigation` otomatis diberikan oleh React Navigation ke setiap layar.
export default function CariKota({ navigation }) {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState([]);
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState('');

  async function cari() {
    const q = kata.trim();
    if (q === '') return;

    setMemuat(true);
    setError('');
    try {
      // Template literal `...${variabel}` = f-string di Python.
      // encodeURIComponent mengamankan spasi/karakter khusus di URL.
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=id`;
      const res = await fetch(url); // mirip requests.get(url)
      if (!res.ok) throw new Error('Server bermasalah');
      const data = await res.json(); // mirip res.json() di Python

      // `??` = pakai nilai kanan jika kiri kosong (null/undefined)
      setHasil(data.results ?? []);
      if (!data.results) setError('Kota tidak ditemukan.');
    } catch (e) {
      setHasil([]);
      setError('Gagal mengambil data. Periksa koneksi internet.');
    } finally {
      setMemuat(false); // selalu dijalankan, berhasil maupun gagal
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.baris}>
        <TextInput
          style={styles.input}
          value={kata}
          onChangeText={setKata}
          placeholder="Contoh: Kuningan"
          onSubmitEditing={cari}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.tombol} onPress={cari}>
          <Text style={styles.teksTombol}>Cari</Text>
        </TouchableOpacity>
      </View>

      {memuat && <ActivityIndicator size="large" color="#1B2A41" style={{ marginTop: 24 }} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={hasil}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            // Pindah layar sambil mengirim data kota
            onPress={() => navigation.navigate('Cuaca', { kota: item })}
          >
            <Text style={styles.nama}>{item.name}</Text>
            <Text style={styles.detail}>
              {[item.admin1, item.country].filter(Boolean).join(', ')}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F5', padding: 20 },
  baris: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD2D9',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  tombol: { backgroundColor: '#1B2A41', borderRadius: 8, paddingHorizontal: 18, justifyContent: 'center' },
  teksTombol: { color: '#FFFFFF', fontWeight: '600' },
  error: { color: '#B42318', marginTop: 16, textAlign: 'center' },
  item: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, marginBottom: 8 },
  nama: { fontSize: 17, fontWeight: '600', color: '#1B2A41' },
  detail: { fontSize: 14, color: '#52606D', marginTop: 2 },
});
