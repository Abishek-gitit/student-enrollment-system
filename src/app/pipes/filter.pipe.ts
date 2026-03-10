import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter',
  standalone: true,
  pure: false
})
export class FilterPipe implements PipeTransform {
  transform<T>(items: T[], searchText: string, fields: string[]): T[] {
    if (!items || !searchText || !fields.length) return items;
    const term = searchText.toLowerCase().trim();
    return items.filter(item => {
      return fields.some(field => {
        const value = (item as any)[field];
        return value && value.toString().toLowerCase().includes(term);
      });
    });
  }
}
