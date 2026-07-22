import React, { useState, useEffect } from 'react';
import { View, Text, Input, Textarea, Picker, Button, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { createItem, updateItem, getItemDetail, validateItem } from '@/services/itemService';
import { categories } from '@/data/categories';
import { ValidationError } from '@/services/itemService';

const ItemFormPage: React.FC = () => {
  const router = useRouter();
  const { id: editId } = router.params; // 有 id 则为编辑模式

  const [form, setForm] = useState({
    name: '',
    model: '',
    categoryId: categories[0].id,
    specification: '',
    purchaseDate: '',
    unitPrice: 0,
    quantity: 1,
    minQuantity: 1,
    location: '',
    responsiblePerson: '',
    supplier: '',
    supplierPhone: '',
    warrantyPeriod: '',
    description: '',
    isConsumable: false,
    isEquipment: false,
  });

  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isEdit = !!editId;

  // 编辑模式：加载已有数据
  useEffect(() => {
    if (editId) {
      getItemDetail(editId).then((item) => {
        if (item) {
          setForm({
            name: item.name,
            model: item.model,
            categoryId: item.categoryId,
            specification: item.specification,
            purchaseDate: item.purchaseDate,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            minQuantity: item.minQuantity,
            location: item.location,
            responsiblePerson: item.responsiblePerson,
            supplier: item.supplier,
            supplierPhone: item.supplierPhone,
            warrantyPeriod: item.warrantyPeriod,
            description: item.description,
            isConsumable: item.isConsumable,
            isEquipment: item.isEquipment,
          });
          setImages(item.images || []);
        }
      }).catch(err => {
        console.error('[ItemForm] load error:', err);
        Taro.showToast({ title: '加载物品信息失败', icon: 'error' });
      });
    }
  }, [editId]);

  const catOptions = categories.map(c => c.name);
  const catIndex = categories.findIndex(c => c.id === form.categoryId);

  const handleInput = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // 清除对应字段的错误提示
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleChooseImage = () => {
    Taro.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        setImages(prev => [...prev, ...res.tempFilePaths].slice(0, 3));
      }
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // 客户端预校验
    if (!form.name.trim()) {
      setFieldErrors({ name: '物品名称不能为空' });
      Taro.showToast({ title: '请输入物品名称', icon: 'none' });
      return;
    }
    if (!form.model.trim()) {
      setFieldErrors({ model: '型号规格不能为空' });
      Taro.showToast({ title: '请输入型号规格', icon: 'none' });
      return;
    }

    setSubmitting(true);
    try {
      const itemData = {
        ...form,
        name: form.name.trim(),
        model: form.model.trim(),
        unitPrice: Number(form.unitPrice),
        quantity: Number(form.quantity),
        minQuantity: Number(form.minQuantity),
        categoryName: categories.find(c => c.id === form.categoryId)?.name || '',
        status: 'available' as const,
        images,
        dailyUsage: 0,
        wearParts: [],
      };

      if (isEdit) {
        await updateItem(editId, itemData);
        Taro.showToast({ title: '修改成功', icon: 'success' });
      } else {
        await createItem(itemData);
        Taro.showToast({ title: '创建成功', icon: 'success' });
      }

      setFieldErrors({});
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (err: any) {
      console.error('[ItemForm] submit error:', err);
      // 尝试解析服务端验证错误
      const msg = err.message || '';
      if (msg.includes('数据验证失败')) {
        const parts = msg.split(': ');
        if (parts.length > 1) {
          Taro.showToast({ title: parts[1].slice(0, 30), icon: 'none' });
        } else {
          Taro.showToast({ title: '输入数据有误，请检查', icon: 'none' });
        }
      } else {
        Taro.showToast({ title: isEdit ? '修改失败' : '创建失败', icon: 'error' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.formCard}>
        <Text className={styles.formTitle}>基本信息</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>物品名称 *</Text>
          <Input
            className={`${styles.formInput} ${fieldErrors.name ? styles.formInputError : ''}`}
            value={form.name}
            placeholder="请输入物品名称"
            onInput={(e) => handleInput('name', e.detail.value)}
          />
          {fieldErrors.name && <Text className={styles.fieldError}>{fieldErrors.name}</Text>}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>型号规格 *</Text>
          <Input
            className={`${styles.formInput} ${fieldErrors.model ? styles.formInputError : ''}`}
            value={form.model}
            placeholder="请输入型号"
            onInput={(e) => handleInput('model', e.detail.value)}
          />
          {fieldErrors.model && <Text className={styles.fieldError}>{fieldErrors.model}</Text>}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>分类</Text>
          <Picker
            mode="selector"
            range={catOptions}
            value={catIndex >= 0 ? catIndex : 0}
            onChange={(e) => handleInput('categoryId', categories[Number(e.detail.value)].id)}
          >
            <View className={styles.formPicker}>
              <Text>{catOptions[catIndex >= 0 ? catIndex : 0]}</Text>
              <Text style={{ color: '#86909c' }}>▼</Text>
            </View>
          </Picker>
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>规格描述</Text>
          <Input className={styles.formInput} value={form.specification} placeholder="详细规格描述" onInput={(e) => handleInput('specification', e.detail.value)} />
        </View>
      </View>

      <View className={styles.formCard}>
        <Text className={styles.formTitle}>库存信息</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>数量</Text>
          <Input
            className={`${styles.formInput} ${fieldErrors.quantity ? styles.formInputError : ''}`}
            value={String(form.quantity)}
            type="number"
            placeholder="数量"
            onInput={(e) => handleInput('quantity', Number(e.detail.value) || 0)}
          />
          {fieldErrors.quantity && <Text className={styles.fieldError}>{fieldErrors.quantity}</Text>}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>最低库存量</Text>
          <Input className={styles.formInput} value={String(form.minQuantity)} type="number" placeholder="低于此值预警" onInput={(e) => handleInput('minQuantity', Number(e.detail.value) || 0)} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>存放位置</Text>
          <Input className={styles.formInput} value={form.location} placeholder="如：A栋101室" onInput={(e) => handleInput('location', e.detail.value)} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>责任人</Text>
          <Input className={styles.formInput} value={form.responsiblePerson} placeholder="责任人姓名" onInput={(e) => handleInput('responsiblePerson', e.detail.value)} />
        </View>
      </View>

      <View className={styles.formCard}>
        <Text className={styles.formTitle}>采购与供应商</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>采购日期</Text>
          <Input
            className={`${styles.formInput} ${fieldErrors.purchaseDate ? styles.formInputError : ''}`}
            value={form.purchaseDate}
            placeholder="如：2026-01-01"
            onInput={(e) => handleInput('purchaseDate', e.detail.value)}
          />
          {fieldErrors.purchaseDate && <Text className={styles.fieldError}>{fieldErrors.purchaseDate}</Text>}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>单价（元）</Text>
          <Input className={styles.formInput} value={String(form.unitPrice)} type="number" placeholder="0" onInput={(e) => handleInput('unitPrice', Number(e.detail.value) || 0)} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>供应商</Text>
          <Input className={styles.formInput} value={form.supplier} placeholder="供应商名称" onInput={(e) => handleInput('supplier', e.detail.value)} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>供应商电话</Text>
          <Input
            className={`${styles.formInput} ${fieldErrors.supplierPhone ? styles.formInputError : ''}`}
            value={form.supplierPhone}
            placeholder="联系电话"
            onInput={(e) => handleInput('supplierPhone', e.detail.value)}
          />
          {fieldErrors.supplierPhone && <Text className={styles.fieldError}>{fieldErrors.supplierPhone}</Text>}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>保修期限</Text>
          <Input className={styles.formInput} value={form.warrantyPeriod} placeholder="如：1年" onInput={(e) => handleInput('warrantyPeriod', e.detail.value)} />
        </View>
      </View>

      <View className={styles.formCard}>
        <Text className={styles.formTitle}>其他信息</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>使用说明</Text>
          <Textarea className={styles.formTextarea} value={form.description} placeholder="填写使用说明、注意事项等" onInput={(e) => handleInput('description', e.detail.value)} />
        </View>
      </View>

      <View className={styles.formCard}>
        <Text className={styles.formTitle}>物品图片</Text>
        <View className={styles.imageUploadArea}>
          {images.map((img, i) => (
            <View key={i} className={styles.imagePreviewWrap}>
              <Image className={styles.imagePreview} src={img} mode="aspectFill" />
              <View className={styles.imageRemove} onClick={() => handleRemoveImage(i)}>✕</View>
            </View>
          ))}
          {images.length < 3 && (
            <View className={styles.imageAddBtn} onClick={handleChooseImage}>
              <Text className={styles.imageAddIcon}>＋</Text>
              <Text className={styles.imageAddText}>上传图片</Text>
            </View>
          )}
        </View>
        <Text className={styles.formTip}>最多上传3张图片，建议尺寸 800x800px</Text>
      </View>

      <View className={styles.submitBtn} onClick={handleSubmit}>
        <Text>{submitting ? '保存中...' : isEdit ? '保存修改' : '保存物品'}</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
};

export default ItemFormPage;
