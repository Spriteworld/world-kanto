import { BaseItem } from '@spriteworld/data';

export default class BikeVoucher extends BaseItem {
  constructor() {
    super({
      id: 'bike_voucher',
      name: 'Bike Voucher',
      category: 'key',
      description: 'A voucher for obtaining a bicycle from the Bike Shop.',
    });
  }
}
